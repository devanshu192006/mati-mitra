'use server';
/**
 * @fileOverview Analyzes satellite vegetation index data (NDVI) to provide a health assessment.
 *
 * - analyzeSatelliteData - A function that handles the data analysis process.
 * - AnalyzeSatelliteDataInput - The input type for the analyzeSatelliteData function.
 * - AnalyzeSatelliteDataOutput - The return type for the analyzeSatelliteData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSatelliteDataInputSchema = z.object({
  ndviData: z.string().describe('A JSON string representing an array of NDVI data points over time. Each point should have a "date" and "ndvi" value.'),
});
export type AnalyzeSatelliteDataInput = z.infer<typeof AnalyzeSatelliteDataInputSchema>;

const AnalyzeSatelliteDataOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the crop health based on the NDVI trend, indicating whether it is improving, declining, or stable, and providing potential reasons or recommendations.'),
});
export type AnalyzeSatelliteDataOutput = z.infer<typeof AnalyzeSatelliteDataOutputSchema>;

export async function analyzeSatelliteData(input: AnalyzeSatelliteDataInput): Promise<AnalyzeSatelliteDataOutput> {
  return analyzeSatelliteDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSatelliteDataPrompt',
  input: {schema: AnalyzeSatelliteDataInputSchema},
  output: {schema: AnalyzeSatelliteDataOutputSchema},
  prompt: `You are an expert in remote sensing and agricultural science. Your task is to analyze time-series NDVI (Normalized Difference Vegetation Index) data for a farm plot and provide a simple, actionable summary for a farmer.

  NDVI values range from -1 to +1. Higher values (typically > 0.4) indicate healthier, denser vegetation. Lower values can indicate stress, disease, or sparse vegetation.

  Analyze the following NDVI data trend:
  {{{ndviData}}}

  Based on the trend, provide a concise summary. State whether the crop health is improving, declining, or stable. Mention the latest NDVI value and what it generally signifies. If the trend is negative, suggest possible causes (e.g., water stress, nutrient deficiency, pests) and recommend that the farmer inspect the field.
  Keep the language simple and direct.`,
});

const analyzeSatelliteDataFlow = ai.defineFlow(
  {
    name: 'analyzeSatelliteDataFlow',
    inputSchema: AnalyzeSatelliteDataInputSchema,
    outputSchema: AnalyzeSatelliteDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
