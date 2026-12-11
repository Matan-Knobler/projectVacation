import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getUserByEmail, userRegister } from "../logic/UserLogic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const register = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }
    if (String(password).length < 4) {
      return res
        .status(400)
        .json({ message: "Password must be at least 4 characters" });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await userRegister({ firstName, lastName, email, password: hashedPassword });

    res.status(201).json({ message: "User created successfully" });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await getUserByEmail(email);
    const isMatch = user?.password
      ? await bcrypt.compare(password, user.password)
      : false;

    // Same answer for unknown email and wrong password, so the response
    // doesn't reveal which emails are registered.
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
