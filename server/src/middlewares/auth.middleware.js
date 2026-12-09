import jwt from "jsonwebtoken";
import { errorResponse } from "../utils/apiResponse.js";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer "))
    return errorResponse(res, "No token provided", 401);

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    return errorResponse(res, "Invalid or expired token", 401);
  }
};

// Role guard — use after verifyToken
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return errorResponse(res, "Access denied", 403);
  next();
};
