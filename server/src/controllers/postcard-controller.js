import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/async-handler.js";
import { HttpError } from "../utils/http-error.js";
import { createOpaqueToken, hashToken } from "../utils/crypto.js";
import { postcardSchema, updatePostcardSchema, openDeliverySchema, savePostcardSchema } from "../validators/postcard.js";
import { sendDeliveryEmail } from "../services/email-service.js";

const postcardFields = {
  id: true, recipientEmail: true, recipientName: true, senderDisplayName: true,
  title: true, message: true, theme: true, status: true, sentAt: true, createdAt: true
};

export const createDraft = asyncHandler(async (req, res) => {
  const input = postcardSchema.parse(req.body);
  const postcard = await prisma.postcard.create({
    data: { ...input, senderId: req.session.userId, status: "DRAFT" },
    select: postcardFields
  });
  res.status(201).json({ postcard });
});

export const updateDraft = asyncHandler(async (req, res) => {
  const input = updatePostcardSchema.parse(req.body);
  const existing = await prisma.postcard.findFirst({
    where: { id: req.params.id, senderId: req.session.userId, status: "DRAFT" }
  });
  if (!existing) throw new HttpError(404, "Draft not found.", "DRAFT_NOT_FOUND");

  const postcard = await prisma.postcard.update({
    where: { id: existing.id },
    data: input,
    select: postcardFields
  });
  res.json({ postcard });
});

export const deleteDraft = asyncHandler(async (req, res) => {
  const result = await prisma.postcard.deleteMany({
    where: { id: req.params.id, senderId: req.session.userId, status: "DRAFT" }
  });
  if (!result.count) throw new HttpError(404, "Draft not found.", "DRAFT_NOT_FOUND");
  res.status(204).end();
});

export const sendPostcard = asyncHandler(async (req, res) => {
  const postcard = await prisma.postcard.findFirst({
    where: {
      id: req.params.id,
      senderId: req.session.userId,
      status: "DRAFT"
    },
    include: {
      sender: { select: { displayName: true } }
    }
  });

  if (!postcard) {
    throw new HttpError(404, "Draft not found.", "DRAFT_NOT_FOUND");
  }

  const rawToken = createOpaqueToken();
  const sentAt = new Date();
  const expiresAt = new Date(
    sentAt.getTime() +
    env.DELIVERY_LINK_TTL_DAYS * 24 * 60 * 60 * 1000
  );

  // Atomically transition the draft and create its delivery token.
  await prisma.$transaction(async (tx) => {
    const updated = await tx.postcard.updateMany({
      where: {
        id: postcard.id,
        senderId: req.session.userId,
        status: "DRAFT"
      },
      data: {
        status: "SENT",
        sentAt
      }
    });

    // Another request may already have sent this postcard.
    if (updated.count !== 1) {
      throw new HttpError(
        409,
        "This postcard has already been sent or is no longer a draft.",
        "DRAFT_ALREADY_SENT"
      );
    }

    await tx.deliveryToken.create({
      data: {
        postcardId: postcard.id,
        tokenHash: hashToken(rawToken),
        expiresAt
      }
    });
  });

  // Keep the token in the URL fragment: fragments are not sent
  // in HTTP requests or Referer headers.
  const link = `${env.APP_URL}/receive#token=${rawToken}`;

  let emailStatus = "sent";

  try {
    const result = await sendDeliveryEmail({
      to: postcard.recipientEmail,
      recipientName: postcard.recipientName,
      senderName: postcard.sender.displayName,
      title: postcard.title,
      link
    });

    if (result.previewOnly) {
      emailStatus = "preview_only";
    }
  } catch {
    emailStatus = "failed";
  }

  res.status(200).json({
    message: emailStatus === "failed"
      ? "Postcard created, but the notification email could not be sent. Contact support before retrying."
      : "Your postcard has been sent.",
    emailStatus,
    postcard: {
      id: postcard.id,
      status: "SENT",
      sentAt: sentAt.toISOString()
    }
  });
});
export const listSent = asyncHandler(async (req, res) => {
  const postcards = await prisma.postcard.findMany({
    where: { senderId: req.session.userId },
    orderBy: { createdAt: "desc" },
    select: postcardFields
  });
  res.json({ postcards });
});

export const openDelivery = asyncHandler(async (req, res) => {
  const { token } = openDeliverySchema.parse(req.body);
  const record = await prisma.deliveryToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      postcard: {
        select: {
          id: true, recipientEmail: true, recipientName: true,
          senderDisplayName: true, title: true, message: true, theme: true, sentAt: true, status: true
        }
      }
    }
  });

  if (!record || record.revokedAt || record.expiresAt <= new Date() || record.postcard.status !== "SENT") {
    throw new HttpError(404, "This postcard link is unavailable or has expired.", "DELIVERY_UNAVAILABLE");
  }

  if (!record.openedAt) {
    await prisma.deliveryToken.update({
      where: { id: record.id },
      data: { openedAt: new Date() }
    });
  }

  // Never return recipient email or internal token/database identifiers here.
  res.json({
    postcard: {
      senderDisplayName: record.postcard.senderDisplayName,
      recipientName: record.postcard.recipientName,
      title: record.postcard.title,
      message: record.postcard.message,
      theme: record.postcard.theme,
      sentAt: record.postcard.sentAt
    }
  });
});

export const saveToMailbox = asyncHandler(async (req, res) => {
  const { postcardId } = savePostcardSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  if (!user?.emailVerifiedAt) {
    throw new HttpError(403, "Verify your email before saving postcards to your mailbox.", "EMAIL_NOT_VERIFIED");
  }

  const postcard = await prisma.postcard.findFirst({
    where: {
      id: postcardId,
      recipientEmail: user.email,
      status: "SENT",
      deliveryTokens: { some: { revokedAt: null, expiresAt: { gt: new Date() } } }
    },
    select: { id: true }
  });
  if (!postcard) throw new HttpError(404, "Postcard not found for this mailbox.", "POSTCARD_NOT_FOUND");

  await prisma.mailboxSave.upsert({
    where: { userId_postcardId: { userId: user.id, postcardId } },
    create: { userId: user.id, postcardId },
    update: {}
  });
  res.status(201).json({ message: "Saved to your mailbox." });
});

export const listMailbox = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  if (!user?.emailVerifiedAt) {
    throw new HttpError(403, "Verify your email before opening your mailbox.", "EMAIL_NOT_VERIFIED");
  }

  const saved = await prisma.mailboxSave.findMany({
    where: { userId: user.id },
    orderBy: { savedAt: "desc" },
    select: {
      savedAt: true,
      postcard: {
        select: {
          id: true, senderDisplayName: true, title: true, message: true,
          theme: true, sentAt: true, status: true
        }
      }
    }
  });

  res.json({
    postcards: saved
      .filter((entry) => entry.postcard.status === "SENT")
      .map((entry) => ({ ...entry.postcard, savedAt: entry.savedAt }))
  });
});

export const revokeDelivery = asyncHandler(async (req, res) => {
  const postcard = await prisma.postcard.findFirst({
    where: { id: req.params.id, senderId: req.session.userId, status: "SENT" },
    select: { id: true }
  });
  if (!postcard) throw new HttpError(404, "Sent postcard not found.", "POSTCARD_NOT_FOUND");

  await prisma.$transaction([
    prisma.deliveryToken.updateMany({
      where: { postcardId: postcard.id, revokedAt: null },
      data: { revokedAt: new Date() }
    }),
    prisma.postcard.update({ where: { id: postcard.id }, data: { status: "REVOKED" } })
  ]);
  res.json({ message: "Delivery link revoked." });
});
