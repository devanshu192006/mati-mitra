"use client"

import React, { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Satellite, Bot, Loader2, TrendingUp, TrendingDown, TrendingUpIcon } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { getSatelliteAnalysis } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { type AnalyzeSatelliteDataOutput } from "@/ai/flows/analyze-satellite-data";

const chartData = [
  { date: "Jan '24", ndvi: 0.2 },
  { date: "Feb '24", ndvi: 0.3 },
  { date: "Mar '24", ndvi: 0.4 },
  { date: "Apr '24", ndvi: 0.7 },
  { date: "May '24", ndvi: 0.6 },
  { date: "Jun '24", ndvi: 0.8 },
];

const chartConfig = {
  ndvi: {
    label: "NDVI",
    color: "hsl(var(--chart-1))",
  },
};

export function SatelliteAnalyticsCard({ className }: { className?: string }) {
  const satelliteImage = PlaceHolderImages.find((img) => img.id === "satellite-map");
  const [isPending, startTransition] = useTransition();
  const [analysis, setAnalysis] = useState<AnalyzeSatelliteDataOutput | null>(null);
  const { toast } = useToast();

  const handleAnalysis = () => {
    startTransition(async () => {
      const response = await getSatelliteAnalysis({ ndviData: JSON.stringify(chartData) });
      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error analyzing satellite data.",
        });
      } else {
        setAnalysis(response);
      }
    });
  };

  const currentNdvi = chartData[chartData.length - 1].ndvi;
  const previousNdvi = chartData[chartData.length - 2].ndvi;
  const trend = currentNdvi > previousNdvi ? "improving" : currentNdvi < previousNdvi ? "declining" : "stable";

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Satellite className="text-primary" />
          Satellite Health Analytics
        </CardTitle>
        <CardDescription>Vegetation Index (NDVI) for your plot</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col gap-4">
        <div className="aspect-video w-full bg-muted rounded-lg overflow-hidden relative">
          {satelliteImage && (
            <Image
              src={satelliteImage.imageUrl}
              alt="Satellite map of farm"
              fill
              className="object-cover"
              data-ai-hint={satelliteImage.imageHint}
            />
          )}
           <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm p-2 rounded-lg text-center">
            <p className="text-xs text-muted-foreground">Current NDVI</p>
            <p className="text-2xl font-bold text-primary">{currentNdvi.toFixed(2)}</p>
            <div className={cn("flex items-center justify-center text-xs gap-1", 
              trend === 'improving' ? 'text-green-600' : 
              trend === 'declining' ? 'text-red-600' : 'text-gray-500'
            )}>
              {trend === 'improving' && <TrendingUp className="size-4" />}
              {trend === 'declining' && <TrendingDown className="size-4" />}
              <span>{trend.charAt(0).toUpperCase() + trend.slice(1)}</span>
            </div>
          </div>
        </div>
        <div className="flex-grow h-32">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
              <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area
                dataKey="ndvi"
                type="natural"
                fill="var(--color-ndvi)"
                fillOpacity={0.4}
                stroke="var(--color-ndvi)"
              />
            </AreaChart>
          </ChartContainer>
        </div>
        {analysis && (
          <div className="p-4 bg-secondary/50 rounded-lg space-y-2">
            <h4 className="font-semibold flex items-center gap-2"><Bot /> AI Analysis</h4>
            <p className="text-sm whitespace-pre-wrap font-mono">{analysis.summary}</p>
          </div>
        )}
      </CardContent>
       <CardFooter>
        <Button onClick={handleAnalysis} disabled={isPending} className="w-full">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Get AI Analysis
        </Button>
      </CardFooter>
    </Card>
  );
}
