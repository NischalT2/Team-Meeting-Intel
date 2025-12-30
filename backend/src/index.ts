import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import meetingRouter from "./routes/meeting";
import taskRouter from "./routes/task";
import userRouter from "./routes/user";
import transcriptionRouter from "./routes/transcription";
import searchRouter from "./routes/search";
import analyticsRouter from "./routes/analytics";
import { setupSocketIO } from "./socket";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/meetings", meetingRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/users", userRouter);
app.use("/api/transcription", transcriptionRouter);
app.use("/api/search", searchRouter);
app.use("/api/analytics", analyticsRouter);

const httpServer = createServer(app);
const io = new Server(httpServer, { 
  cors: { 
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

setupSocketIO(io);

httpServer.listen(4000, () => console.log("Backend running on :4000"));