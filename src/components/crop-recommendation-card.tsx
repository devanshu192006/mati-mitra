"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Leaf, Loader2, Bot, User, MapPin, FlaskConical } from "lucide-react";
import { getCropRecommendation } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { type CropRecommendationFromDataOutput } from "@/ai/flows/crop-recommendation-from-data";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

export function CropRecommendationCard({ className }: { className?: string }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<CropRecommendationFromDataOutput | null>(null);
  const { toast } = useToast();
  const recommendationBg = PlaceHolderImages.find((img) => img.id === "recommendation-bg");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const farmLocation = formData.get("farmLocation") as string;
    const soilData = formData.get("soilData") as string;

    startTransition(async () => {
      const response = await getCropRecommendation({ farmLocation, soilData });
      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not get recommendation. Please check your inputs.",
        });
      } else {
        setResult(response);
      }
    });
  };

  const handleExpertEscalation = () => {
    toast({
      title: "Escalated to Expert",
      description: "A human expert will review your request and get back to you shortly.",
    });
  };

  return (
    <Card className={cn("flex flex-col relative overflow-hidden", className)}>
      {recommendationBg && (
        <Image
          src={recommendationBg.imageUrl}
          alt={recommendationBg.description}
          fill
          className="object-cover"
          data-ai-hint={recommendationBg.imageHint}
        />
      )}
       <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
       <div className="relative flex flex-col flex-grow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Leaf />
            AI Crop Recommendations
          </CardTitle>
        </CardHeader>
        <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
          <CardContent className="space-y-4 flex-grow">
            <div className="space-y-2">
              <Label htmlFor="farmLocation" className="flex items-center gap-2 text-white/90"><MapPin className="size-4" /> Farm Location (India)</Label>
              <Input id="farmLocation" name="farmLocation" placeholder="e.g., Yavatmal, Maharashtra" required className="bg-white/10 text-white placeholder:text-white/60 border-white/20" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="soilData" className="flex items-center gap-2 text-white/90"><FlaskConical className="size-4" /> Soil Data</Label>
              <Textarea
                id="soilData"
                name="soilData"
                placeholder="e.g., pH: 6.5, Nitrogen: 250 kg/ha, Phosphorus: 55 kg/ha, Potassium: 300 kg/ha"
                required
                 className="bg-white/10 text-white placeholder:text-white/60 border-white/20"
              />
            </div>
            {isPending && (
              <div className="flex items-center justify-center gap-2 text-white/90 p-4">
                <Loader2 className="animate-spin" />
                <span>Generating recommendations...</span>
              </div>
            )}
            {result && (
              <div className="p-4 bg-black/50 backdrop-blur-sm rounded-lg space-y-4 text-white">
                <h4 className="font-semibold flex items-center gap-2"><Bot /> AI Assessment</h4>
                <p className="text-sm whitespace-pre-wrap font-mono">{result.recommendedCrops}</p>
                <Button variant="outline" size="sm" onClick={handleExpertEscalation} className="bg-transparent text-white border-white/50 hover:bg-white/10">
                  <User className="mr-2 size-4" /> Escalate to Expert
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              Get Recommendations
            </Button>
          </CardFooter>
        </form>
       </div>
    </Card>
  );
}
