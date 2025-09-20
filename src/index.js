import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Auto-seed admin + brands
async function autoSeed() {
  const admin = await prisma.user.findUnique({ where: { username: "admin" } });
  if (!admin) {
    const hash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || "admin123", 10);
    await prisma.user.create({
      data: { username: "admin", passwordHash: hash, role: "ADMIN" }
    });
    console.log("Seeded admin user (admin/admin123)");
  }
  const brands = await prisma.brand.count();
  if (brands === 0) {
    await prisma.brand.createMany({
      data: [
        { name: "Essilor" },
        { name: "Zeiss" },
        { name: "Hoya" },
        { name: "Transe Vision Care" },
        { name: "Vision RX" },
        { name: "Bausch & Lomb" }
      ]
    });
    console.log("Seeded sample brands.");
  }
}
autoSeed();

// Health check
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Auth login
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: "Invalid credentials" });
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, role: user.role, username: user.username });
});

// Brands list
app.get("/api/brands", async (req, res) => {
  const brands = await prisma.brand.findMany({ include: { products: true } });
  res.json(brands);
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
