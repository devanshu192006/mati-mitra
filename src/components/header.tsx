"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header({ onVoiceCommand }: { onVoiceCommand?: () => void }) {
  
  const handleVoiceClick = () => {
    if (onVoiceCommand) {
      onVoiceCommand();
    }
  };

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-card px-4 md:px-6 sticky top-0 z-10">
      <SidebarTrigger className="md:hidden" />
      <h1 className="text-lg font-semibold md:text-xl font-headline">Dashboard</h1>
      <div className="ml-auto flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          onClick={handleVoiceClick}
          aria-label="Activate voice command"
        >
          <Mic className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
