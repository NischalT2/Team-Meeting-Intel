import { Server } from "socket.io";
import prisma from "./db/prisma";

export function setupSocketIO(io: Server) {
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    // Join meeting room
    socket.on("join-meeting", async (meetingId: string) => {
      socket.join(`meeting:${meetingId}`);
      console.log(`Socket ${socket.id} joined meeting ${meetingId}`);

      // Send current state
      try {
        const meeting = await prisma.meeting.findUnique({
          where: { id: meetingId },
          include: { tasks: true },
        });
        socket.emit("meeting-state", meeting);
      } catch (error) {
        console.error("Error fetching meeting state:", error);
      }
    });

    // Leave meeting room
    socket.on("leave-meeting", (meetingId: string) => {
      socket.leave(`meeting:${meetingId}`);
      console.log(`Socket ${socket.id} left meeting ${meetingId}`);
    });

    // Task updates
    socket.on("task-update", async ({ meetingId, taskId, updates }) => {
      try {
        const task = await prisma.task.update({
          where: { id: taskId },
          data: updates,
        });

        // Broadcast to all clients in the meeting room
        io.to(`meeting:${meetingId}`).emit("task-updated", task);
      } catch (error) {
        console.error("Error updating task:", error);
        socket.emit("error", { message: "Failed to update task" });
      }
    });

    // Task creation
    socket.on("task-create", async ({ meetingId, task }) => {
      try {
        const newTask = await prisma.task.create({
          data: {
            ...task,
            meetingId,
          },
        });

        io.to(`meeting:${meetingId}`).emit("task-created", newTask);
      } catch (error) {
        console.error("Error creating task:", error);
        socket.emit("error", { message: "Failed to create task" });
      }
    });

    // Task deletion
    socket.on("task-delete", async ({ meetingId, taskId }) => {
      try {
        await prisma.task.delete({
          where: { id: taskId },
        });

        io.to(`meeting:${meetingId}`).emit("task-deleted", { taskId });
      } catch (error) {
        console.error("Error deleting task:", error);
        socket.emit("error", { message: "Failed to delete task" });
      }
    });

    // Transcript updates
    socket.on("transcript-update", async ({ meetingId, transcript }) => {
      try {
        const meeting = await prisma.meeting.update({
          where: { id: meetingId },
          data: { transcript },
        });

        io.to(`meeting:${meetingId}`).emit("transcript-updated", meeting);
      } catch (error) {
        console.error("Error updating transcript:", error);
        socket.emit("error", { message: "Failed to update transcript" });
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}

