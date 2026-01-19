'use server';
/**
 * @fileOverview A conversational AI assistant for agricultural inquiries.
 *
 * - chatWithAssistant - A function that handles the conversation, including image analysis.
 * - ChatWithAssistantInput - The input type for the chatWithAssistant function.
 * - ChatWithAssistantOutput - The return type for the chatWithAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithAssistantInputSchema = z.object({
  history: z.array(z.any()).describe('The chat history between the user and the assistant.'),
  message: z.string().describe('The latest message from the user.'),
  photoDataUri: z.string().optional().describe(
    "An optional photo of a crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

const ChatWithAssistantOutputSchema = z.object({
  response: z.string().describe('The AI assistant\'s response to the user.'),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;

export async function chatWithAssistant(input: ChatWithAssistantInput): Promise<ChatWithAssistantOutput> {
  return chatWithAssistantFlow(input);
}

const systemPrompt = `You are MaatiMitra, an expert AI agricultural assistant for farmers in India. Your goal is to provide helpful, actionable advice.

- If an image is provided, analyze it to identify the crop, detect diseases, pests, or nutrient deficiencies.
- If no image is provided, use the context of the conversation to answer the user's questions.
- Provide clear recommendations for fertilizers, pesticides, and other farming practices suitable for the Indian context.
- Keep your responses concise and easy to understand for a farmer.
- If you cannot answer a question, politely say so.`;

const chatWithAssistantFlow = ai.defineFlow(
  {
    name: 'chatWithAssistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async input => {
    
    const parts: any[] = [{ text: input.message }];
    if (input.photoDataUri) {
      parts.push({ media: { url: input.photoDataUri } });
    }

    const response = await ai.generate({
      history: input.history,
      prompt: parts,
      system: systemPrompt,
    });
    return { response: response.text };
  }
);
