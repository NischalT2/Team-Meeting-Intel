// LLM service for extracting action items and summarization
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ActionItem {
  description: string;
  assignee: string;
  deadline: string | null;
}

export interface MeetingSummary {
  summary: string;
  actionItems: ActionItem[];
  keyPoints: string[];
}

export class LLMService {
  /**
   * Extract action items from transcript
   * To be implemented on Day 5-6
   */
  async extractActionItems(transcript: string): Promise<ActionItem[]> {
    if (!process.env.OPENAI_API_KEY) {
      console.warn("OPENAI_API_KEY not set, returning empty action items");
      return [];
    }

    try {
      const prompt = `Extract action items from this meeting transcript. For each action item, identify:
1. The task description
2. The assignee (who should do it)
3. The deadline (if mentioned)

Return as JSON array with format: [{"description": "...", "assignee": "...", "deadline": "..."}]

Transcript:
${transcript}

Return only valid JSON, no markdown formatting.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) return [];

      const parsed = JSON.parse(content);
      // Handle both {actionItems: [...]} and direct array formats
      if (Array.isArray(parsed)) {
        return parsed;
      }
      return parsed.actionItems || parsed.items || [];
    } catch (error) {
      console.error("Error extracting action items:", error);
      return [];
    }
  }

  /**
   * Generate meeting summary
   */
  async generateSummary(transcript: string): Promise<MeetingSummary> {
    if (!process.env.OPENAI_API_KEY) {
      return {
        summary: "Summary unavailable (OpenAI API key not configured)",
        actionItems: [],
        keyPoints: [],
      };
    }

    try {
      const prompt = `Summarize this meeting transcript and extract:
1. A concise summary (2-3 sentences)
2. Action items with assignees and deadlines
3. Key discussion points

Return as JSON with format:
{
  "summary": "...",
  "actionItems": [{"description": "...", "assignee": "...", "deadline": "..."}],
  "keyPoints": ["...", "..."]
}

Transcript:
${transcript}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      return JSON.parse(content) as MeetingSummary;
    } catch (error) {
      console.error("Error generating summary:", error);
      return {
        summary: "Error generating summary",
        actionItems: [],
        keyPoints: [],
      };
    }
  }
}

export default new LLMService();
