'use server';

/**
 * @fileOverview Summarizes real-time pest alerts for farmers in an easy-to-understand format.
 *
 * - summarizePestAlerts - A function that summarizes pest alerts.
 * - SummarizePestAlertsInput - The input type for the summarizePestAlerts function.
 * - SummarizePestAlertsOutput - The return type for the summarizePestAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePestAlertsInputSchema = z.object({
  pestAlerts: z.string().describe('A list of real-time pest alerts.'),
});
export type SummarizePestAlertsInput = z.infer<typeof SummarizePestAlertsInputSchema>;

const SummarizePestAlertsOutputSchema = z.object({
  summary: z.string().describe('A summarized version of the pest alerts.'),
});
export type SummarizePestAlertsOutput = z.infer<typeof SummarizePestAlertsOutputSchema>;

export async function summarizePestAlerts(input: SummarizePestAlertsInput): Promise<SummarizePestAlertsOutput> {
  return summarizePestAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizePestAlertsPrompt',
  input: {schema: SummarizePestAlertsInputSchema},
  output: {schema: SummarizePestAlertsOutputSchema},
  prompt: `You are an agricultural expert. You will receive real-time pest alerts and summarize them into an easy-to-understand format for farmers.

Pest Alerts: {{{pestAlerts}}}`,
});

const summarizePestAlertsFlow = ai.defineFlow(
  {
    name: 'summarizePestAlertsFlow',
    inputSchema: SummarizePestAlertsInputSchema,
    outputSchema: SummarizePestAlertsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
