'use server';
/**
 * @fileOverview A flow that fetches weather data for a given location.
 *
 * - getWeatherDataForLocation - A function that fetches weather data.
 * - GetWeatherDataForLocationInput - The input type for the getWeatherDataForLocation function.
 * - GetWeatherDataForLocationOutput - The return type for the getWeatherDataForLocation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetWeatherDataForLocationInputSchema = z.object({
  location: z.string().describe('The location for which to fetch weather data. Should be a location within India.'),
});
export type GetWeatherDataForLocationInput = z.infer<typeof GetWeatherDataForLocationInputSchema>;

const GetWeatherDataForLocationOutputSchema = z.object({
    location: z.string().describe("The location for the weather data."),
    temperature: z.number().describe("The current temperature in Celsius."),
    condition: z.string().describe("The current weather condition."),
    humidity: z.string().describe("The current humidity percentage."),
    wind: z.string().describe("The current wind speed."),
});
export type GetWeatherDataForLocationOutput = z.infer<typeof GetWeatherDataForLocationOutputSchema>;


const getWeatherTool = ai.defineTool(
    {
      name: 'getWeather',
      description: 'Get the current weather for a location.',
      inputSchema: z.object({ location: z.string() }),
      outputSchema: GetWeatherDataForLocationOutputSchema,
    },
    async ({ location }) => {
        // This is a mock tool. In a real application, you would call a weather API.
        // For demonstration, we'll return a random temperature.
        console.log(`Faking weather for ${location}`);
        const temp = Math.floor(Math.random() * (45 - 15 + 1)) + 15;
        return {
            location: location,
            temperature: temp,
            condition: "Sunny",
            humidity: `${Math.floor(Math.random() * (80 - 30 + 1)) + 30}%`,
            wind: `${Math.floor(Math.random() * (25 - 5 + 1)) + 5} kph`,
        };
    }
);


export async function getWeatherDataForLocation(
  input: GetWeatherDataForLocationInput
): Promise<GetWeatherDataForLocationOutput> {
  return getWeatherDataForLocationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWeatherDataPrompt',
  input: {schema: GetWeatherDataForLocationInputSchema},
  output: {schema: GetWeatherDataForLocationOutputSchema},
  tools: [getWeatherTool],
  prompt: `Get the weather for the given location using the provided tool.

  Location: {{{location}}}
`,
});

const getWeatherDataForLocationFlow = ai.defineFlow(
  {
    name: 'getWeatherDataForLocationFlow',
    inputSchema: GetWeatherDataForLocationInputSchema,
    outputSchema: GetWeatherDataForLocationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
