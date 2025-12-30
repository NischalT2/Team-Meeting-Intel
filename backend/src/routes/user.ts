import { Router } from "express";
import prisma from "../db/prisma";

const router = Router();

// Get or create user (used by NextAuth)
router.post("/get-or-create", async (req, res) => {
  try {
    const { email, name, image } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    // Try to find existing user
    let user = await prisma.user.findUnique({
      where: { email },
    });

    // Create user if doesn't exist
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: name || null,
          image: image || null,
        },
      });
    } else {
      // Update user info if provided
      if (name || image) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            ...(name && { name }),
            ...(image && { image }),
          },
        });
      }
    }

    res.json(user);
  } catch (error) {
    console.error("Error getting/creating user:", error);
    res.status(500).json({ error: "Failed to get or create user" });
  }
});

// Get user by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        meetings: {
          include: { tasks: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

export default router;

