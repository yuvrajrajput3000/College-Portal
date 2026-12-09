import { errorResponse } from "../utils/apiResponse.js";

export const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const requestedStatus = Number(err?.statusCode ?? err?.status);
  const statusCode =
    Number.isInteger(requestedStatus) && requestedStatus >= 400 && requestedStatus < 600
      ? requestedStatus
      : 500;
  const isProduction = process.env.NODE_ENV === "production";
  const message =
    statusCode >= 500 && isProduction
      ? "Internal server error"
      : err?.message || "Internal server error";

  if (!isProduction) {
    console.error(err);
  }

  return errorResponse(res, message, statusCode);
};
