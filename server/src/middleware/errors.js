// server/src/middleware/errors.js

/**
 * Last-resort error handler. Logs the real error on the server and returns
 * a generic message, so stack traces and internals never reach the client.
 * @param {unknown} err
 * @param {import("express").Request} _req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} _next
 */
export function errorHandler(err, _req, res, _next) {
  console.error(err);
  res.status(500).json({ ok: false, message: "Something went wrong. Please try again." });
}