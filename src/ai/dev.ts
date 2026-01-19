'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/crop-recommendation-from-data.ts';
import '@/ai/flows/summarize-pest-alerts.ts';
import '@/ai/flows/analyze-uploaded-crop-image.ts';
import '@/ai/flows/summarize-weather-data.ts';
import '@/ai/flows/get-weather-data-for-location.ts';
import '@/ai/flows/chat-with-assistant.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/analyze-satellite-data.ts';
