import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function originCheck(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.get("origin");
  // Non-browser clients may omit Origin. Browser requests with an Origin must
  // match the configured frontend origin. Session cookies are SameSite=Lax.
  if (origin && origin !== env.CLIENT_ORIGIN) {
    return next(new HttpError(403, "Request origin is not allowed.", "ORIGIN_NOT_ALLOWED"));
  }
  next();
}
