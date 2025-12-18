import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import meetingRouter from "./routes/meeting";
import taskRouter from "./routes/task";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/meetings", meetingRouter);
app.use("/api/tasks", taskRouter);

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" }});

io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
});

httpServer.listen(4000, () => console.log("Backend running on :4000"));