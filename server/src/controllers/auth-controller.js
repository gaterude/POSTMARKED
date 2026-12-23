import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/async-handler.js";
import { HttpError } from "../utils/http-error.js";
import { createOpaqueToken, hashToken } from "../utils/crypto.js";
import { registerSchema, loginSchema, verifyEmailSchema } from "../validators/auth.js";
import { sendVerificationEmail } from "../services/email-service.js";

const publicUser = (user) => ({
  id: user.id,
  email: user.email,
  displayName: user.displayName,
  emailVerified: Boolean(user.emailVerifiedAt)
});

export const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      displayName: input.displayName,
      passwordHash
    }
  });

  const rawToken = createOpaqueToken();
  await prisma.verificationToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  const link = `${env.APP_URL}/verify-email#token=${rawToken}`;
  try {
    await sendVerificationEmail({ to: user.email, displayName: user.displayName, link });
  } catch {
    // Account creation remains successful; verification can be retried through
    // a future resend-verification endpoint.
    console.error("Verification email delivery failed for a newly registered account.");
  }

  res.status(201).json({
    user: publicUser(user),
    message: "Account created. Check your email to verify your address."
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const input = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same response for unknown email and wrong password avoids account enumeration.
  const valid = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!valid) throw new HttpError(401, "Email or password is incorrect.", "INVALID_CREDENTIALS");

  req.session.regenerate((error) => {
    if (error) return next(error);
    req.session.userId = user.id;
    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      res.json({ user: publicUser(user) });
    });
  });
});

export const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("postmarked.sid");
    res.status(204).end();
  });
};

export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  if (!user) throw new HttpError(401, "Please sign in again.", "AUTH_REQUIRED");
  res.json({ user: publicUser(user) });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = verifyEmailSchema.parse(req.body);
  const tokenHash = hashToken(token);
  const record = await prisma.verificationToken.findUnique({ where: { tokenHash } });

  if (!record || record.usedAt || record.expiresAt <= new Date()) {
    throw new HttpError(400, "This verification link is invalid or has expired.", "INVALID_VERIFICATION_LINK");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerifiedAt: new Date() }
    }),
    prisma.verificationToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() }
    })
  ]);

  res.json({ message: "Email address verified. Your mailbox is ready." });
});
