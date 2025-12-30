import { Router } from "express";
import prisma from "../db/prisma";

const router = Router();

// Search meetings and tasks
router.get("/", async (req, res) => {
  try {
    const { q, userId, status, type = "all" } = req.query;

    if (!q || typeof q !== "string") {
      return res.status(400).json({ error: "Search query is required" });
    }

    const searchTerm = q.toLowerCase();

    if (type === "meetings" || type === "all") {
      const meetings = await prisma.meeting.findMany({
        where: {
          ...(userId && { userId: userId as string }),
          OR: [
            { title: { contains: searchTerm, mode: "insensitive" as any } },
            { transcript: { contains: searchTerm, mode: "insensitive" as any } },
          ],
        },
        include: {
          tasks: true,
          user: true,
        },
        orderBy: { createdAt: "desc" },
      });

      if (type === "meetings") {
        return res.json({ meetings, tasks: [] });
      }

      // Also search tasks if type is "all"
      const taskMeetingIds = await prisma.task.findMany({
        where: {
          description: { contains: searchTerm, mode: "insensitive" as any },
          ...(status && { status: status as string }),
        },
        select: { meetingId: true },
        distinct: ["meetingId"],
      });

      const meetingIds = new Set([
        ...meetings.map((m) => m.id),
        ...taskMeetingIds.map((t) => t.meetingId),
      ]);

      const allMeetings = await prisma.meeting.findMany({
        where: {
          id: { in: Array.from(meetingIds) },
          ...(userId && { userId: userId as string }),
        },
        include: {
          tasks: {
            where: {
              OR: [
                { description: { contains: searchTerm, mode: "insensitive" as any } },
                { assignee: { contains: searchTerm, mode: "insensitive" as any } },
              ],
              ...(status && { status: status as string }),
            },
          },
          user: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return res.json({ meetings: allMeetings, tasks: [] });
    }

    // Search only tasks
    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { description: { contains: searchTerm, mode: "insensitive" as any } },
          { assignee: { contains: searchTerm, mode: "insensitive" as any } },
        ],
        ...(status && { status: status as string }),
      },
      include: {
        meeting: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ meetings: [], tasks });
  } catch (error) {
    console.error("Error searching:", error);
    res.status(500).json({ error: "Failed to search" });
  }
});

export default router;

