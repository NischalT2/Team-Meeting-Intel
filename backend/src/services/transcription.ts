// Transcription service
// This will integrate with Whisper API or cloud STT services

export interface TranscriptionSegment {
  text: string;
  start: number;
  end: number;
}

export class TranscriptionService {
  /**
   * Transcribe audio file (to be implemented on Day 3)
   * For now, returns mock data
   */
  async transcribeAudio(audioFile: File | Buffer): Promise<TranscriptionSegment[]> {
    // TODO: Implement actual transcription
    // Options:
    // 1. OpenAI Whisper API
    // 2. Google Speech-to-Text
    // 3. Azure Speech Services
    // 4. Local Whisper model
    
    return [];
  }

  /**
   * Transcribe audio stream (for real-time transcription)
   */
  async transcribeStream(audioStream: any): Promise<AsyncGenerator<TranscriptionSegment>> {
    // TODO: Implement streaming transcription
    throw new Error("Not implemented yet");
  }
}

export default new TranscriptionService();
