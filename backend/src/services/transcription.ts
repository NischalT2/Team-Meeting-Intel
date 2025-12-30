// Transcription service using OpenAI Whisper API
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { pipeline } from "stream";
import { createWriteStream } from "fs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const streamPipeline = promisify(pipeline);

export interface TranscriptionSegment {
  text: string;
  start: number;
  end: number;
  speaker?: string;
}

export class TranscriptionService {
  /**
   * Transcribe audio file using OpenAI Whisper API
   */
  async transcribeAudio(audioBuffer: Buffer, filename: string = "audio.webm"): Promise<{
    text: string;
    segments: TranscriptionSegment[];
  }> {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY not configured");
    }

    try {
      // Save buffer to temporary file
      const tempDir = path.join(process.cwd(), "temp");
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const tempFilePath = path.join(tempDir, `audio-${Date.now()}.webm`);
      fs.writeFileSync(tempFilePath, audioBuffer);

      // Transcribe using Whisper API
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempFilePath),
        model: "whisper-1",
        response_format: "verbose_json",
        timestamp_granularities: ["segment"],
      });

      // Clean up temp file
      fs.unlinkSync(tempFilePath);

      // Format segments
      const segments: TranscriptionSegment[] = (transcription as any).segments?.map((seg: any) => ({
        text: seg.text,
        start: seg.start,
        end: seg.end,
      })) || [];

      return {
        text: transcription.text,
        segments,
      };
    } catch (error) {
      console.error("Error transcribing audio:", error);
      throw new Error(`Transcription failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  /**
   * Transcribe audio from URL (for uploaded files)
   */
  async transcribeAudioFromBuffer(audioBuffer: Buffer): Promise<{
    text: string;
    segments: TranscriptionSegment[];
  }> {
    return this.transcribeAudio(audioBuffer);
  }

  /**
   * Format transcript with timestamps
   */
  formatTranscriptWithTimestamps(segments: TranscriptionSegment[]): string {
    return segments
      .map((seg) => {
        const startTime = this.formatTimestamp(seg.start);
        return `[${startTime}] ${seg.text}`;
      })
      .join("\n\n");
  }

  /**
   * Format seconds to MM:SS
   */
  private formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
}

export default new TranscriptionService();
