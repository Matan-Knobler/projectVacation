import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { removeImage } from "../utils/imageStore";

// Checks the request body against a schema before the controller runs.
// Bad input gets a 400 with the first problem; good input continues with
// req.body replaced by the clean values (trimmed text, price as a number).
// On routes with an image it must run after multer, which fills req.body.
//
// field: the auth routes answer with { message }, the vacation routes with { error }.
export const validate =
  (schema: ZodType, field: "message" | "error" = "error") =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      removeImage(req.file?.filename); // the upload was saved before this check
      return res.status(400).json({ [field]: result.error.issues[0].message });
    }
    req.body = result.data;
    next();
  };
