'use server';

/**
 * @fileOverview A flow that summarizes weather data for farmers.
 *
 * - summarizeWeatherData - A function that summarizes weather data.
 * - SummarizeWeatherDataInput - The input type for the summarizeWeatherData function.
 * - SummarizeWeatherDataOutput - The return type for the summarizeWeatherData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWeatherDataInputSchema = z.object({
  village: z.string().describe('The village for which to summarize weather data.'),
  fieldData: z.string().describe('Data from the specific field.'),
  weatherData: z.string().describe('The weather data to summarize.'),
});
export type SummarizeWeatherDataInput = z.infer<typeof SummarizeWeatherDataInputSchema>;

const SummarizeWeatherDataOutputSchema = z.object({
  summary: z.string().describe('A summary of the weather data in a format easily understood by farmers.'),
});
export type SummarizeWeatherDataOutput = z.infer<typeof SummarizeWeatherDataOutputSchema>;

export async function summarizeWeatherData(input: SummarizeWeatherDataInput): Promise<SummarizeWeatherDataOutput> {
  return summarizeWeatherDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeWeatherDataPrompt',
  input: {schema: SummarizeWeatherDataInputSchema},
  output: {schema: SummarizeWeatherDataOutputSchema},
  prompt: `You are an AI assistant providing weather alerts to farmers.

  Summarize the following weather data in an easy-to-understand format for a farmer in the village of {{village}}, taking into account the following field data:

  Field Data: {{fieldData}}

  Weather Data: {{weatherData}}
  `,
});

const summarizeWeatherDataFlow = ai.defineFlow(
  {
    name: 'summarizeWeatherDataFlow',
    inputSchema: SummarizeWeatherDataInputSchema,
    outputSchema: SummarizeWeatherDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
