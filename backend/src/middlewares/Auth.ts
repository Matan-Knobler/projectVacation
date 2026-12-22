import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { getUserLevel } from "../logic/UserLogic";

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

// Like verifyToken, but a request with no token goes through as a guest
// (req.user stays empty). A token that is there but invalid is still rejected,
// so the site can notice an expired login and sign the user out.
export const optionalToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.header("Authorization")) return next();
  return verifyToken(req, res, next);
};

// Rejects requests whose :id is not a positive whole number.
export const validateId = (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id ?? req.params.vacationId);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid id" });
  }
  next();
};

// Must run after verifyToken. Only lets admins (level 1) through.
// A token stays valid for a day, so the level inside it can be out of date.
// The database has the last word: a demoted admin loses access right away.
export const verifyAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // A regular user's token is refused without asking the database
    const isAdmin = req.user?.level === 1 && (await getUserLevel(req.user.id)) === 1;
    if (!isAdmin) {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  } catch (err) {
    next(err); // Express 4 doesn't catch errors from async middleware by itself
  }
};
