import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import type { AuthUser } from "../types/auth.js";

const SALT_ROUNDS = 12;

function signToken(user: AuthUser) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: "7d" }
  );
}

function toAuthUser(doc: { _id: { toString(): string }; email: string; name: string }): AuthUser {
  return {
    id: doc._id.toString(),
    email: doc.email,
    name: doc.name,
  };
}

export async function register(input: {
  name: string;
  email: string;
  password: string;
}) {
  const name = input.name?.trim();
  const email = input.email?.trim().toLowerCase();
  const password = input.password;

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }
  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash });
  const authUser = toAuthUser(user);

  return { user: authUser, token: signToken(authUser) };
}

export async function login(input: { email: string; password: string }) {
  const email = input.email?.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new AppError("Invalid email or password", 401);
  }

  const authUser = toAuthUser(user);
  return { user: authUser, token: signToken(authUser) };
}

export async function getMe(userId: string) {
  const user = await User.findById(userId).select("-passwordHash");
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return toAuthUser(user);
}

export function verifyToken(token: string): AuthUser {
  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthUser;
    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }
}
