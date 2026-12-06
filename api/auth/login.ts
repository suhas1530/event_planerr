import bcrypt from "bcryptjs";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { MongoServerError, type Document } from "mongodb";
import { createSessionToken, setNoStore, setSessionCookie } from "../../server/auth";
import { getDatabase } from "../../server/db";

type AdminUser = Document & {
  email: string;
  passwordHash: string;
  role: "admin";
  createdAt: Date;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStore(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredEmail || !configuredPassword) {
    return res.status(503).json({ error: "Admin login has not been configured." });
  }

  if (!isRecord(req.body)) {
    return res.status(400).json({ error: "Enter your email and password." });
  }

  const email =
    typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    password.length === 0 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({ error: "Enter a valid email and password." });
  }

  try {
    const database = await getDatabase();
    const admins = database.collection<AdminUser>("admin_users");
    await admins.createIndex({ email: 1 }, { unique: true });

    let admin = await admins.findOne({ email, role: "admin" });
    if (!admin && email === configuredEmail && password === configuredPassword) {
      const adminCount = await admins.countDocuments({ role: "admin" });
      if (adminCount === 0) {
        try {
          await admins.insertOne({
            email: configuredEmail,
            passwordHash: await bcrypt.hash(configuredPassword, 12),
            role: "admin",
            createdAt: new Date(),
          });
        } catch (error) {
          if (!(error instanceof MongoServerError) || error.code !== 11000) {
            throw error;
          }
        }
        admin = await admins.findOne({ email: configuredEmail, role: "admin" });
      }
    }

    if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }

    const token = await createSessionToken({
      id: admin._id.toString(),
      email: admin.email,
    });
    setSessionCookie(res, token);
    return res.status(200).json({ authenticated: true, email: admin.email });
  } catch (error) {
    console.error("Admin login failed.", error);
    return res.status(500).json({ error: "Unable to sign in right now." });
  }
}
