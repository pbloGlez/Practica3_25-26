import { Router } from "express";
import { getDb } from "../mongo";
import { User } from "../types";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = Router();
const usersCollection = () => getDb().collection<User>("users");

// Ruta de POST - /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body ?? {};

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Invalid field types" });
    }
    const existingEmail = await usersCollection().findOne({ email });
    if (existingEmail) {
      return res.status(409).json({ message: "Email already registered" });
    }
    const existingUsername = await usersCollection().findOne({ username });
    if (existingUsername) {
      return res.status(409).json({ message: "Username already registered" });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    await usersCollection().insertOne({
      username,
      email,
      passwordHash,
      createdAt: new Date(),
    });

    res.status(201).json({ message: "User created" });
  } catch (err) {
    res.status(400).json(err);
  }
});

//Ruta de POST - /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await usersCollection().findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id?.toString() },
      process.env.SECRET!,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token });
  } catch (err) {
    res.status(400).json(err);
  }
});

export default router;
;