import { Router } from "express";
import prisma from "../db/prisma";

const router = Router();

// Get all meetings (optionally filtered by userId)
router.get("/", async (req, res) => {
  try {
    const { userId } = req.query;
    const meetings = await prisma.meeting.findMany({
      where: userId ? { userId: userId as string } : undefined,
      include: { tasks: true, user: true },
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
    const { title, userId } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }
    if (!userId) {
      return res.status(400).json({ error: "UserId is required" });
    }
    const meeting = await prisma.meeting.create({
      data: { title, userId },
      include: { tasks: true, user: true },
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

// Process transcript and extract action items
router.post("/:id/process-transcript", async (req, res) => {
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id: req.params.id },
    });

    if (!meeting || !meeting.transcript) {
      return res.status(400).json({ error: "Meeting transcript not found" });
    }

    const llmService = (await import("../services/llm")).default;
    const actionItems = await llmService.extractActionItems(meeting.transcript);

    // Create tasks from action items
    const createdTasks = await Promise.all(
      actionItems.map((item) =>
        prisma.task.create({
          data: {
            meetingId: meeting.id,
            description: item.description,
            assignee: item.assignee || "Unassigned",
            deadline: item.deadline || null,
            status: "open",
          },
        })
      )
    );

    res.json({ actionItems: createdTasks });
  } catch (error) {
    console.error("Error processing transcript:", error);
    res.status(500).json({ error: "Failed to process transcript" });
  }
});

export default router;
