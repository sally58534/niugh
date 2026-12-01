import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { AppError } from "../utils/app-error.js";
import { signAuthToken } from "../utils/jwt.js";

const router = Router();

const authSchema = z.object({
  email: z.string().trim().email("Please provide a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters long.")
});

router.post("/register", async (req, res) => {
  const { email, password } = authSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash
    },
    select: {
      id: true,
      email: true,
      createdAt: true
    }
  });

  const token = signAuthToken({
    userId: user.id,
    email: user.email
  });

  res.status(201).json({
    token,
    user
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = authSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email }
  });

  // Same message as a wrong password so the response doesn't reveal which emails exist.
  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password.", 401);
  }

  const token = signAuthToken({
    userId: user.id,
    email: user.email
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt
    }
  });
});

export default router;
