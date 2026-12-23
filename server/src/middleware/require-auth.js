import { HttpError } from "../utils/http-error.js";

export function requireAuth(req, _res, next) {
  if (!req.session?.userId) {
    return next(new HttpError(401, "Please sign in to continue.", "AUTH_REQUIRED"));
  }
  next();
}
