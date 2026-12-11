import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

export interface TokenPayload {
  id: number;
  level: number;
}

export interface AuthRequest extends Request {
  user?: TokenPayload;
}

// Checks that the request has a valid JWT and puts its payload on req.user.
export const verifyToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  let token = req.header("Authorization");
  if (!token) return res.status(401).json({ error: "Access denied" });

  if (token.startsWith("Bearer ")) {
    token = token.slice(7);
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Must run after verifyToken. Only lets admins (level 1) through.
export const verifyAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (req.user?.level !== 1) {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};
