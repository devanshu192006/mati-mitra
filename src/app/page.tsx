
"use client";

import React, { useRef } from "react";
import { AuthGate } from "@/components/auth-gate";
import { DashboardLayout, type DashboardLayoutHandle } from "@/components/dashboard-layout";
import { CropRecommendationCard } from "@/components/crop-recommendation-card";
import { ImageAnalysisCard } from "@/components/image-analysis-card";
import { AlertsCard } from "@/components/alerts-card";
import { SatelliteAnalyticsCard } from "@/components/satellite-analytics-card";
import { WeatherDashboardCard } from "@/components/weather-dashboard-card";
import { ChatAssistantCard, type ChatAssistantCardHandle } from "@/components/chat-assistant-card";
import { CropPricesCard } from "@/components/crop-prices-card";
import { CropNewsCard } from "@/components/crop-news-card";

export default function Home() {
  const chatAssistantRef = useRef<ChatAssistantCardHandle>(null);
  const dashboardLayoutRef = useRef<DashboardLayoutHandle>(null);

  const handleVoiceCommand = () => {
    chatAssistantRef.current?.activateVoiceCommand();
  };

  // Expose handleVoiceCommand to the dashboard layout
  React.useEffect(() => {
    if (dashboardLayoutRef.current) {
      dashboardLayoutRef.current.setVoiceCommandHandler(() => handleVoiceCommand);
    }
  }, []);

  return (
    <AuthGate>
      <DashboardLayout ref={dashboardLayoutRef}>
        <div className="p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <WeatherDashboardCard />
            <div className="grid gap-6 md:grid-cols-2">
              <CropRecommendationCard />
              <ImageAnalysisCard />
            </div>
             <AlertsCard />
          </div>
          <div className="lg:col-span-1 flex flex-col gap-6">
            <CropNewsCard />
            <CropPricesCard />
            <ChatAssistantCard ref={chatAssistantRef} />
            <SatelliteAnalyticsCard />
          </div>
        </div>
      </DashboardLayout>
    </AuthGate>
  );
}
