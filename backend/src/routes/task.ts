import { Router } from "express";
import prisma from "../db/prisma";
import { slackIntegration, githubIntegration } from "../services/integrations";

const router = Router();

// Get all tasks for a meeting
router.get("/meeting/:meetingId", async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { meetingId: req.params.meetingId },
      orderBy: { createdAt: "desc" },
    });
    res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// Create a new task
router.post("/", async (req, res) => {
  try {
    const { meetingId, description, assignee, deadline, status, notifySlack, createGitHubIssue } = req.body;
    if (!meetingId || !description) {
      return res.status(400).json({ error: "Meeting ID and description are required" });
    }
    const task = await prisma.task.create({
      data: {
        meetingId,
        description,
        assignee: assignee || "Unassigned",
        deadline: deadline || null,
        status: status || "open",
      },
      include: {
        meeting: true,
      },
    });

    // Send notifications if requested
    if (notifySlack) {
      await slackIntegration.sendTaskNotification({
        id: task.id,
        description: task.description,
        assignee: task.assignee,
        deadline: task.deadline,
        status: task.status,
      }, task.meeting.title);
    }

    if (createGitHubIssue) {
      const issueUrl = await githubIntegration.createIssue({
        id: task.id,
        description: task.description,
        assignee: task.assignee,
        deadline: task.deadline,
        status: task.status,
      }, task.meeting.title);
      if (issueUrl) {
        // Store GitHub issue URL (would need to add field to schema)
        console.log(`GitHub issue created: ${issueUrl}`);
      }
    }

    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// Update a task
router.patch("/:id", async (req, res) => {
  try {
    const { description, assignee, deadline, status } = req.body;
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(description && { description }),
        ...(assignee !== undefined && { assignee }),
        ...(deadline !== undefined && { deadline }),
        ...(status && { status }),
      },
    });
    res.json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// Delete a task
router.delete("/:id", async (req, res) => {
  try {
    await prisma.task.delete({
      where: { id: req.params.id },
    });
    res.status(204).send();
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

export default router;
