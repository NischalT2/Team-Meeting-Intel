import { Router } from "express";
import prisma from "../db/prisma";

const router = Router();

// Get analytics for a user
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    const dateFilter: any = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.gte = new Date(startDate as string);
      if (endDate) dateFilter.createdAt.lte = new Date(endDate as string);
    }

    // Get user's meetings
    const meetings = await prisma.meeting.findMany({
      where: {
        userId,
        ...dateFilter,
      },
      include: {
        tasks: true,
      },
    });

    // Calculate statistics
    const totalMeetings = meetings.length;
    const totalTasks = meetings.reduce((sum, m) => sum + m.tasks.length, 0);
    const completedTasks = meetings.reduce(
      (sum, m) => sum + m.tasks.filter((t) => t.status === "completed").length,
      0
    );
    const openTasks = meetings.reduce(
      (sum, m) => sum + m.tasks.filter((t) => t.status === "open").length,
      0
    );
    const inProgressTasks = meetings.reduce(
      (sum, m) => sum + m.tasks.filter((t) => t.status === "in_progress").length,
      0
    );

    const completionRate =
      totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(1) : "0";

    // Tasks by assignee
    const tasksByAssignee = meetings
      .flatMap((m) => m.tasks)
      .reduce((acc: Record<string, number>, task) => {
        acc[task.assignee] = (acc[task.assignee] || 0) + 1;
        return acc;
      }, {});

    // Tasks created over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentTasks = await prisma.task.findMany({
      where: {
        meeting: {
          userId,
          createdAt: { gte: thirtyDaysAgo },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const tasksByDate = recentTasks.reduce((acc: Record<string, number>, task) => {
      const date = new Date(task.createdAt).toISOString().split("T")[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    res.json({
      overview: {
        totalMeetings,
        totalTasks,
        completedTasks,
        openTasks,
        inProgressTasks,
        completionRate: `${completionRate}%`,
      },
      tasksByAssignee,
      tasksOverTime: Object.entries(tasksByDate).map(([date, count]) => ({
        date,
        count,
      })),
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default router;

