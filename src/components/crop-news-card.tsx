
"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

const newsHeadlines = [
  { id: 1, headline: "Government announces new MSP for Kharif crops, farmers hopeful.", source: "The Agri Times", time: "2m ago", link: "#" },
  { id: 2, headline: "Monsoon arrives early in Kerala, expected to cover Maharashtra by next week.", source: "Weather Today", time: "15m ago", link: "#" },
  { id: 3, headline: "New drone technology for pesticide spraying to be demonstrated in Pune.", source: "FarmTech Now", time: "30m ago", link: "#" },
  { id:4, headline: "Soybean prices surge in international markets due to high demand.", source: "Global Crops", time: "1h ago", link: "#" },
  { id: 5, headline: "Experts recommend soil testing before planting cotton to avoid nutrient deficiency.", source: "Krishi Jagran", time: "2h ago", link: "#" },
  { id: 6, headline: "Subsidy on solar water pumps extended for another year, apply now.", source: "Energy Dept.", time: "3h ago", link: "#" },
];

export function CropNewsCard({ className }: { className?: string }) {
  const [headlines, setHeadlines] = useState(newsHeadlines);

  useEffect(() => {
    // In a real app, you'd fetch news periodically. Here we simulate updates.
    const interval = setInterval(() => {
      // This is a simple simulation of new news arriving.
      setHeadlines(prev => [...prev.slice(1), { ...prev[0], id: Date.now(), time: "Just now" }]);
    }, 30000); // update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Newspaper className="text-primary" />
          Latest Crop News
        </CardTitle>
        <CardDescription>
          Top headlines from the agricultural world.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow overflow-hidden">
        <div className="h-48 relative">
          <div className="absolute top-0 left-0 w-full h-full overflow-y-auto no-scrollbar">
            <ul className="space-y-4">
              {headlines.map((item, index) => (
                <li key={item.id} className="animate-scroll-up" style={{ animationDelay: `${index * -3}s` }}>
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="block p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                    <p className="font-semibold text-sm leading-tight">{item.headline}</p>
                    <div className="flex justify-between items-center mt-1 text-xs text-muted-foreground">
                      <span>{item.source}</span>
                      <span>{item.time}</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
           <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-card to-transparent pointer-events-none" />
           <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-t from-card to-transparent pointer-events-none" />
        </div>
      </CardContent>
      <style jsx>{`
        @keyframes scroll-up {
          0% { transform: translateY(100%); opacity: 0; }
          5%, 95% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }
        .animate-scroll-up {
          animation: scroll-up 15s linear infinite;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </Card>
  );
}
