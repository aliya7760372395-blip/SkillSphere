import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();
const run = async () => {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    throw new Error("Set ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET in .env first.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) {
    console.log("An account with this admin email already exists. No changes made.");
  } else {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await User.create({
      name: process.env.ADMIN_NAME || "SkillSphere Admin",
      email, password, role: "admin"
    });
    console.log("Admin account created.");
  }
  await mongoose.disconnect();
};
run().catch(async (error) => {
  console.error(error.message);
  try { await mongoose.disconnect(); } catch {}
  process.exit(1);
});
