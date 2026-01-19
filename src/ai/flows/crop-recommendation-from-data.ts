'use server';
/**
 * @fileOverview Provides AI-driven crop recommendations based on farm location and soil data.
 *
 * - cropRecommendationFromData - A function that takes farm location and soil data as input and returns crop recommendations.
 * - CropRecommendationFromDataInput - The input type for the cropRecommendationFromData function.
 * - CropRecommendationFromDataOutput - The return type for the cropRecommendationFromData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropRecommendationFromDataInputSchema = z.object({
  farmLocation: z
    .string()
    .describe('The location of the farm. Should be a location within India.'),
  soilData: z
    .string()
    .describe(
      'The detailed data about the soil composition, including pH level, nutrient content (N, P, K), and organic matter percentage.'
    ),
});
export type CropRecommendationFromDataInput = z.infer<
  typeof CropRecommendationFromDataInputSchema
>;

const CropRecommendationFromDataOutputSchema = z.object({
  recommendedCrops: z
    .string()
    .describe(
      'A list of recommended crops suitable for the given farm location and soil data, along with reasons for each recommendation.'
    ),
});
export type CropRecommendationFromDataOutput = z.infer<
  typeof CropRecommendationFromDataOutputSchema
>;

export async function cropRecommendationFromData(
  input: CropRecommendationFromDataInput
): Promise<CropRecommendationFromDataOutput> {
  return cropRecommendationFromDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropRecommendationFromDataPrompt',
  input: {schema: CropRecommendationFromDataInputSchema},
  output: {schema: CropRecommendationFromDataOutputSchema},
  prompt: `You are an AI assistant providing crop recommendations to farmers in India based on their farm location and soil data.

  Given the following farm location and soil data, recommend suitable crops and provide reasons for each recommendation.

  Farm Location: {{{farmLocation}}}
  Soil Data: {{{soilData}}}

  Ensure the recommendations are tailored to the local climate and soil conditions of the specified location within India.
  Consider factors such as water availability, temperature ranges, and common regional agricultural practices.
`,
});

const cropRecommendationFromDataFlow = ai.defineFlow(
  {
    name: 'cropRecommendationFromDataFlow',
    inputSchema: CropRecommendationFromDataInputSchema,
    outputSchema: CropRecommendationFromDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
