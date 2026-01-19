'use server';

/**
 * @fileOverview Analyzes an uploaded crop image to identify potential issues like diseases, pests, or nutrient deficiencies.
 *
 * - analyzeUploadedCropImage - A function that handles the image analysis process.
 * - AnalyzeUploadedCropImageInput - The input type for the analyzeUploadedCropImage function.
 * - AnalyzeUploadedCropImageOutput - The return type for the analyzeUploadedCropImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUploadedCropImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  location: z.string().describe('The location of the farm in India.'),
});
export type AnalyzeUploadedCropImageInput = z.infer<typeof AnalyzeUploadedCropImageInputSchema>;

const AnalyzeUploadedCropImageOutputSchema = z.object({
  assessment: z.string().describe('The AI assessment of the crop image, identifying potential diseases, pests, or nutrient deficiencies, and suggesting solutions.'),
});
export type AnalyzeUploadedCropImageOutput = z.infer<typeof AnalyzeUploadedCropImageOutputSchema>;

export async function analyzeUploadedCropImage(input: AnalyzeUploadedCropImageInput): Promise<AnalyzeUploadedCropImageOutput> {
  return analyzeUploadedCropImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeUploadedCropImagePrompt',
  input: {schema: AnalyzeUploadedCropImageInputSchema},
  output: {schema: AnalyzeUploadedCropImageOutputSchema},
  prompt: `You are an expert agricultural advisor specializing in identifying crop diseases, pests, and nutrient deficiencies. The location of the farm is in India, so take into account the common diseases, pests and deficiencies in this region.

You will analyze the provided image of the crop and its location, and provide an assessment, suggesting potential issues and solutions.

Location: {{{location}}}
Image: {{media url=photoDataUri}}`,
});

const analyzeUploadedCropImageFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedCropImageFlow',
    inputSchema: AnalyzeUploadedCropImageInputSchema,
    outputSchema: AnalyzeUploadedCropImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
