"use server";

import { z } from "zod";
import { cropRecommendationFromData } from "@/ai/flows/crop-recommendation-from-data";
import { analyzeUploadedCropImage } from "@/ai/flows/analyze-uploaded-crop-image";
import { summarizeWeatherData } from "@/ai/flows/summarize-weather-data";
import { summarizePestAlerts } from "@/ai/flows/summarize-pest-alerts";
import { getWeatherDataForLocation } from "@/ai/flows/get-weather-data-for-location";
import { chatWithAssistant } from "@/ai/flows/chat-with-assistant";
import { analyzeSatelliteData } from "@/ai/flows/analyze-satellite-data";
import { textToSpeech, TextToSpeechInput, TextToSpeechOutput } from "@/ai/flows/text-to-speech";
import type { Message } from "genkit";


const cropRecommendationSchema = z.object({
  farmLocation: z.string().min(3, "Location is required."),
  soilData: z.string().min(10, "Soil data is required."),
});

export async function getCropRecommendation(data: { farmLocation: string; soilData: string }) {
  const validatedData = cropRecommendationSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return await cropRecommendationFromData(validatedData.data);
}

const imageAnalysisSchema = z.object({
  photoDataUri: z.string().min(1, "Image is required."),
  location: z.string().min(3, "Location is required."),
});

export async function getimageAnalysis(data: { photoDataUri: string; location: string }) {
  const validatedData = imageAnalysisSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return await analyzeUploadedCropImage(validatedData.data);
}

const weatherAlertSchema = z.object({
  village: z.string().min(1, "Village is required."),
  fieldData: z.string().min(1, "Field data is required."),
  weatherData: z.string().min(1, "Weather data is required."),
});

export async function getWeatherAlert(data: { village: string; fieldData: string; weatherData: string }) {
  const validatedData = weatherAlertSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return await summarizeWeatherData(validatedData.data);
}


const pestAlertSchema = z.object({
  pestAlerts: z.string().min(1, "Pest alerts data is required."),
});

export async function getPestAlert(data: { pestAlerts: string }) {
  const validatedData = pestAlertSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return await summarizePestAlerts(validatedData.data);
}

const weatherDataForLocationSchema = z.object({
  location: z.string().min(3, "Location is required."),
});

export async function getWeatherData(data: { location: string }) {
  const validatedData = weatherDataForLocationSchema.safeParse(data);
  if (!validatedData.success) {
    return { error: validatedData.error.flatten().fieldErrors };
  }
  return await getWeatherDataForLocation(validatedData.data);
}


const chatAssistantSchema = z.object({
    history: z.array(z.any()),
    message: z.string(),
    photoDataUri: z.string().optional(),
});

export async function getChatAssistantResponse(data: { history: Message[], message: string, photoDataUri?: string }) {
    const validatedData = chatAssistantSchema.safeParse(data);
    if (!validatedData.success) {
        return { error: validatedData.error.flatten().fieldErrors };
    }
    return await chatWithAssistant(validatedData.data);
}

const textToSpeechSchema = z.object({
    text: z.string().min(1, "Text is required."),
});

export async function getTextToSpeech(data: { text: string }): Promise<{ audioDataUri: string; error?: undefined; } | { error: any; audioDataUri?: undefined; } > {
    const validatedData = textToSpeechSchema.safeParse(data);
    if (!validatedData.success) {
        return { error: validatedData.error.flatten().fieldErrors };
    }
    const result: TextToSpeechOutput = await textToSpeech(validatedData.data as TextToSpeechInput);
    return { audioDataUri: result.audioDataUri };
}

const satelliteDataSchema = z.object({
    ndviData: z.string().min(1, "NDVI data is required."),
});

export async function getSatelliteAnalysis(data: { ndviData: string }) {
    const validatedData = satelliteDataSchema.safeParse(data);
    if (!validatedData.success) {
        return { error: validatedData.error.flatten().fieldErrors };
    }
    return await analyzeSatelliteData(validatedData.data);
}
