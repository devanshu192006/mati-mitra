"use client";

import React, { useState, useTransition, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Bell, CloudSun, Bug, Loader2, Bot, CloudRain } from "lucide-react";
import { getWeatherAlert, getPestAlert } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const sampleWeatherData = `{"forecast": "5-day", "location": "Nagpur", "data": [{"day": "Mon", "temp_C": 35, "condition": "Sunny", "humidity": 40, "wind_kph": 15, "rain_chance": 10}, {"day": "Tue", "temp_C": 36, "condition": "Partly cloudy", "humidity": 45, "wind_kph": 12, "rain_chance": 20}, {"day": "Wed", "temp_C": 34, "condition": "Light rain shower", "humidity": 60, "wind_kph": 18, "rain_chance": 75}, {"day": "Thu", "temp_C": 33, "condition": "Sunny", "humidity": 55, "wind_kph": 10, "rain_chance": 5}, {"day": "Fri", "temp_C": 35, "condition": "Clear", "humidity": 50, "wind_kph": 14, "rain_chance": 0}]}`;
const samplePestAlerts = "Alert: High risk of Bollworm infestation in cotton crops in Vidarbha region due to recent rainfall. Farmers are advised to monitor fields closely. | Alert: Whitefly population increasing in tomato fields in Pune district. Consider applying recommended pesticides.";
const sampleFieldData = "Crop: Cotton, Stage: Flowering, Soil Moisture: 45%";

export function AlertsCard({ className }: { className?: string }) {
  const [weatherPending, startWeatherTransition] = useTransition();
  const [pestPending, startPestTransition] = useTransition();
  const [weatherResult, setWeatherResult] = useState<string | null>(null);
  const [pestResult, setPestResult] = useState<string | null>(null);
  const { toast } = useToast();

  const highRainChance = useMemo(() => {
    try {
      const weatherData = JSON.parse(sampleWeatherData);
      if (weatherData && weatherData.data && Array.isArray(weatherData.data)) {
        const maxRainChance = Math.max(...weatherData.data.map((day: any) => day.rain_chance || 0));
        return maxRainChance;
      }
    } catch (e) {
      console.error("Failed to parse weather data for rain alert", e);
    }
    return 0;
  }, []);

  const handleWeatherSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startWeatherTransition(async () => {
      const response = await getWeatherAlert({ village: "SampleVillage", fieldData: sampleFieldData, weatherData: sampleWeatherData });
      if (response.error) {
        toast({ variant: "destructive", title: "Error getting weather alert." });
      } else {
        setWeatherResult(response.summary);
      }
    });
  };

  const handlePestSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startPestTransition(async () => {
      const response = await getPestAlert({ pestAlerts: samplePestAlerts });
      if (response.error) {
        toast({ variant: "destructive", title: "Error getting pest alert." });
      } else {
        setPestResult(response.summary);
      }
    });
  };

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="text-primary" />
          Real-Time Alerts
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <Tabs defaultValue="weather" className="flex flex-col h-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="weather"><CloudSun className="mr-2 size-4" /> Weather</TabsTrigger>
            <TabsTrigger value="pest"><Bug className="mr-2 size-4" /> Pests</TabsTrigger>
          </TabsList>
          <TabsContent value="weather" className="flex-grow mt-4">
            <div className="space-y-4">
               {highRainChance > 70 && (
                <Alert variant="destructive" className="bg-red-50 dark:bg-red-950/30">
                  <CloudRain className="size-5" />
                  <AlertTitle>High Rain Alert!</AlertTitle>
                  <AlertDescription>
                    There is a {highRainChance}% chance of heavy rain in your area soon. Take necessary precautions for your crops.
                  </AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleWeatherSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="weatherData">Sample Weather Data</Label>
                  <Textarea id="weatherData" defaultValue={sampleWeatherData} readOnly rows={4} />
                </div>
                <Button type="submit" disabled={weatherPending} className="w-full">
                  {weatherPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Summarize Weather
                </Button>
                {weatherResult && (
                  <div className="p-4 bg-secondary/50 rounded-lg space-y-2">
                    <h4 className="font-semibold flex items-center gap-2"><Bot /> Weather Summary</h4>
                    <p className="text-sm whitespace-pre-wrap font-mono">{weatherResult}</p>
                  </div>
                )}
              </form>
            </div>
          </TabsContent>
          <TabsContent value="pest" className="flex-grow mt-4">
            <form onSubmit={handlePestSubmit} className="space-y-4">
              <div>
                <Label htmlFor="pestData">Sample Pest Alerts</Label>
                <Textarea id="pestData" defaultValue={samplePestAlerts} readOnly rows={4} />
              </div>
              <Button type="submit" disabled={pestPending} className="w-full">
                {pestPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Summarize Pests
              </Button>
              {pestResult && (
                <div className="p-4 bg-secondary/50 rounded-lg space-y-2">
                  <h4 className="font-semibold flex items-center gap-2"><Bot /> Pest Summary</h4>
                  <p className="text-sm whitespace-pre-wrap font-mono">{pestResult}</p>
                </div>
              )}
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
