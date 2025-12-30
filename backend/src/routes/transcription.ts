import { Router } from "express";
import multer from "multer";
import prisma from "../db/prisma";
import transcriptionService from "../services/transcription";
import llmService from "../services/llm";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// Upload and transcribe audio
router.post("/:meetingId/transcribe", upload.single("audio"), async (req, res) => {
  try {
    const { meetingId } = req.params;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({ error: "Audio file is required" });
    }

    // Transcribe audio
    const transcription = await transcriptionService.transcribeAudio(
      audioFile.buffer,
      audioFile.originalname
    );

    // Update meeting with transcript
    const meeting = await prisma.meeting.update({
      where: { id: meetingId },
      data: {
        transcript: transcription.text,
      },
      include: { tasks: true },
    });

    // Extract action items using LLM
    const actionItems = await llmService.extractActionItems(transcription.text);

    // Create tasks from action items
    const createdTasks = await Promise.all(
      actionItems.map((item) =>
        prisma.task.create({
          data: {
            meetingId,
            description: item.description,
            assignee: item.assignee || "Unassigned",
            deadline: item.deadline || null,
            status: "open",
          },
        })
      )
    );

    res.json({
      meeting,
      transcription: {
        text: transcription.text,
        segments: transcription.segments,
        formatted: transcriptionService.formatTranscriptWithTimestamps(transcription.segments),
      },
      actionItems: createdTasks,
    });
  } catch (error) {
    console.error("Error transcribing audio:", error);
    res.status(500).json({
      error: "Failed to transcribe audio",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

// Get transcription segments for a meeting
router.get("/:meetingId/segments", async (req, res) => {
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id: req.params.meetingId },
    });

    if (!meeting || !meeting.transcript) {
      return res.status(404).json({ error: "Transcript not found" });
    }

    // Re-transcribe to get segments (or store segments in DB)
    // For now, return the transcript
    res.json({
      text: meeting.transcript,
      segments: [],
    });
  } catch (error) {
    console.error("Error fetching segments:", error);
    res.status(500).json({ error: "Failed to fetch segments" });
  }
});

export default router;

