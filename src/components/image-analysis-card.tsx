"use client";

import React, { useState, useTransition, useRef } from "react";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Camera, Loader2, Bot, MapPin, Upload, User } from "lucide-react";
import { getimageAnalysis } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { type AnalyzeUploadedCropImageOutput } from "@/ai/flows/analyze-uploaded-crop-image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";

export function ImageAnalysisCard({ className }: { className?: string }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AnalyzeUploadedCropImageOutput | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const defaultCropImage = PlaceHolderImages.find((img) => img.id === "default-crop");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setImageDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!imageDataUri || !location) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please upload an image and provide the location.",
      });
      return;
    }

    startTransition(async () => {
      const response = await getimageAnalysis({ photoDataUri: imageDataUri, location });
      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not analyze image. Please try again.",
        });
      } else {
        setResult(response);
      }
    });
  };

  const handleExpertEscalation = () => {
    toast({
      title: "Escalated to Expert",
      description: "A human expert will review your image and get back to you shortly.",
    });
  };

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="text-primary" />
          Crop Image Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="grid md:grid-cols-2 gap-4 items-start">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cropImage" className="flex items-center gap-2"><Upload className="size-4" /> Upload Crop Image</Label>
              <Input id="cropImage" name="cropImage" type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                Choose Image
              </Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="imageLocation" className="flex items-center gap-2"><MapPin className="size-4" /> Location (India)</Label>
              <Input id="imageLocation" name="imageLocation" placeholder="e.g., Nashik, Maharashtra" required value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>
          <div className="aspect-video w-full bg-muted rounded-lg overflow-hidden relative">
            <Image
              src={preview || defaultCropImage?.imageUrl || "https://picsum.photos/seed/crop1/800/600"}
              alt="Crop preview"
              fill
              className="object-cover"
              data-ai-hint={defaultCropImage?.imageHint}
            />
          </div>
        </div>

        {isPending && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground p-4">
            <Loader2 className="animate-spin" />
            <span>Analyzing image...</span>
          </div>
        )}
        {result && (
          <div className="p-4 bg-secondary/50 rounded-lg space-y-4">
            <h4 className="font-semibold flex items-center gap-2"><Bot /> AI Assessment</h4>
            <p className="text-sm whitespace-pre-wrap font-mono">{result.assessment}</p>
             <Button variant="outline" size="sm" onClick={handleExpertEscalation}>
                <User className="mr-2 size-4" /> Escalate to Expert
              </Button>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSubmit} disabled={isPending || !preview || !location} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
          Analyze Crop
        </Button>
      </CardFooter>
    </Card>
  );
}
