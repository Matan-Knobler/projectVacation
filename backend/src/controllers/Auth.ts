import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getUserByEmail, userRegister } from "../logic/UserLogic";

// A real bcrypt hash that matches no password. Login compares against it when the
// email isn't registered, so both cases take the same time. Without it, a fast
// answer would reveal that the email has no account.
const NO_USER_HASH = "$2b$10$4RHdaoMNObj.KoZxlfnUDOlxE8QYJpVxVFGcNF2VDZBOo4fO6NlPy";

// The fields in req.body were already checked by validate() in routes/Auth.ts.
export const register = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await userRegister({ firstName, lastName, email, password: hashedPassword });

    res.status(201).json({ message: "User created successfully" });
  } catch (err: any) {
    // Two requests with the same email at the same moment: both pass the check
    // above, and the database's UNIQUE rule stops the second one
    if (err?.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email already exists" });
    }
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await getUserByEmail(email);
    const isMatch = await bcrypt.compare(password, user?.password ?? NO_USER_HASH);

    // Same answer (and same time) for unknown email and wrong password, so the
    // response doesn't reveal which emails are registered.
    if (!user || !isMatch) {
      return res.status(401).json({ message: "Email or password incorrect" });
    }

    const token = jwt.sign(
      { id: user.id, level: user.level },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" }
    );
    delete user.password;

    res.status(200).json({ user, token });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
};
