import { Router } from "express";
import prisma from "../db/prisma";

const router = Router();

// Get all meetings
router.get("/", async (req, res) => {
  try {
    const meetings = await prisma.meeting.findMany({
      include: { tasks: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(meetings);
  } catch (error) {
    console.error("Error fetching meetings:", error);
    res.status(500).json({ error: "Failed to fetch meetings" });
  }
});

// Get a single meeting
router.get("/:id", async (req, res) => {
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id: req.params.id },
      include: { tasks: true },
    });
    if (!meeting) {
      return res.status(404).json({ error: "Meeting not found" });
    }
    res.json(meeting);
  } catch (error) {
    console.error("Error fetching meeting:", error);
    res.status(500).json({ error: "Failed to fetch meeting" });
  }
});

// Create a new meeting
router.post("/", async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }
    const meeting = await prisma.meeting.create({
      data: { title },
      include: { tasks: true },
    });
    res.status(201).json(meeting);
  } catch (error) {
    console.error("Error creating meeting:", error);
    res.status(500).json({ error: "Failed to create meeting" });
  }
});

// Update meeting transcript
router.patch("/:id/transcript", async (req, res) => {
  try {
    const { transcript } = req.body;
    const meeting = await prisma.meeting.update({
      where: { id: req.params.id },
      data: { transcript },
    });
    res.json(meeting);
  } catch (error) {
    console.error("Error updating transcript:", error);
    res.status(500).json({ error: "Failed to update transcript" });
  }
});

export default router;
