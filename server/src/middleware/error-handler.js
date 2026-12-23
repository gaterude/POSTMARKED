import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export function notFound(_req, res) {
  res.status(404).json({ error: { code: "NOT_FOUND", message: "That route does not exist." } });
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check the information and try again.",
        details: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    });
  }

  if (error?.code === "P2002") {
    return res.status(409).json({ error: { code: "CONFLICT", message: "That information is already in use." } });
  }

  if (error?.status && error?.code) {
    return res.status(error.status).json({
      error: { code: error.code, message: error.message }
    });
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    console.error("Database request failed:", error.code);
  } else {
    console.error("Unhandled server error:", error?.message ?? "Unknown error");
  }

  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." }
  });
}
