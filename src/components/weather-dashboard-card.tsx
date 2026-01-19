"use client";

import React, { useState, useTransition } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Cloud, CloudRain, CloudSun, Sun, Wind, Droplets, Loader2, MapPin } from "lucide-react";
import { getWeatherData } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

type WeatherData = {
  location: string;
  temperature: number;
  condition: string;
  humidity: string;
  wind: string;
};

const defaultWeatherData = {
  location: "Nagpur, Maharashtra",
  temperature: 35,
  condition: "Sunny",
  humidity: "40%",
  wind: "15 kph",
};

const forecastData = [
    { day: "Mon", temp: 35, condition: "Sunny", rain: 0 },
    { day: "Tue", temp: 36, condition: "Partly cloudy", rain: 10 },
    { day: "Wed", temp: 34, condition: "Light rain shower", rain: 40 },
    { day: "Thu", temp: 33, condition: "Sunny", rain: 0 },
    { day: "Fri", temp: 35, condition: "Clear", rain: 5 },
    { day: "Sat", temp: 36, condition: "Partly cloudy", rain: 20 },
    { day: "Sun", temp: 32, condition: "Light rain shower", rain: 60 },
    { day: "Mon", temp: 34, condition: "Sunny", rain: 0 },
    { day: "Tue", temp: 35, condition: "Partly cloudy", rain: 15 },
    { day: "Wed", temp: 33, condition: "Light rain shower", rain: 55 },
    { day: "Thu", temp: 32, condition: "Sunny", rain: 5 },
    { day: "Fri", temp: 34, condition: "Clear", rain: 0 },
    { day: "Sat", temp: 35, condition: "Partly cloudy", rain: 25 },
    { day: "Sun", temp: 31, condition: "Light rain shower", rain: 70 },
    { day: "Mon", temp: 33, condition: "Sunny", rain: 10 },
];


const getWeatherIcon = (condition: string, className?: string) => {
  switch (condition.toLowerCase()) {
    case "sunny":
    case "clear":
      return <Sun className={cn("text-yellow-500", className)} />;
    case "partly cloudy":
      return <CloudSun className={cn("text-gray-500", className)} />;
    case "light rain shower":
    case "rain":
      return <CloudRain className={cn("text-blue-500", className)} />;
    default:
      return <Cloud className={cn("text-gray-400", className)} />;
  }
};

export function WeatherDashboardCard({ className }: { className?: string }) {
  const [isPending, startTransition] = useTransition();
  const [weatherData, setWeatherData] = useState<WeatherData>(defaultWeatherData);
  const [locationInput, setLocationInput] = useState("");
  const { toast } = useToast();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!locationInput) {
      toast({
        variant: "destructive",
        title: "Location required",
        description: "Please enter a location.",
      });
      return;
    }
    startTransition(async () => {
      const response = await getWeatherData({ location: locationInput });
      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not fetch weather data. Please try again.",
        });
      } else {
        setWeatherData(response as WeatherData);
      }
    });
  };


  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle>Weather Dashboard</CardTitle>
        <CardDescription>{weatherData.location}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            {getWeatherIcon(weatherData.condition, "size-16")}
            <div>
              <p className="text-5xl font-bold">{weatherData.temperature}°C</p>
              <p className="text-muted-foreground">{weatherData.condition}</p>
            </div>
          </div>
          <div className="space-y-2 text-right">
            <div className="flex items-center gap-2 justify-end">
              <Droplets className="size-4 text-muted-foreground" />
              <span>Humidity: {weatherData.humidity}</span>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Wind className="size-4 text-muted-foreground" />
              <span>Wind: {weatherData.wind}</span>
            </div>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-2">15-Day Rainwater Forecast</h4>
            <Carousel
              opts={{
                align: "start",
              }}
              className="w-full"
            >
              <CarouselContent>
                {forecastData.map((day, index) => (
                  <CarouselItem key={index} className="basis-1/5">
                    <div className="p-1">
                       <div className="flex flex-col items-center p-2 rounded-lg bg-secondary/50">
                        <p className="font-semibold">{day.day}</p>
                        {getWeatherIcon(day.condition, "size-8 my-1")}
                        <p className="text-sm">{day.temp}°C</p>
                        <div className="flex items-center gap-1 text-xs text-blue-600 mt-1">
                          <CloudRain className="size-3" />
                          <span>{day.rain}%</span>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden sm:flex" />
              <CarouselNext className="hidden sm:flex" />
            </Carousel>
        </div>
      </CardContent>
      <CardFooter>
        <form onSubmit={handleSubmit} className="w-full flex items-center gap-2">
            <Label htmlFor="location-input" className="sr-only">Location</Label>
            <MapPin className="text-muted-foreground" />
            <Input 
                id="location-input"
                placeholder="Enter a location in India" 
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
            />
            <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Get Weather
            </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
