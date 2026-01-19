"use client";

import React, { forwardRef, useImperativeHandle, useState } from "react";
import dynamic from "next/dynamic";

const DynamicSidebarWithProvider = dynamic(
  () => import('./dynamic-sidebar').then(mod => mod.DynamicSidebarWithProvider),
  { ssr: false }
);

export interface DashboardLayoutHandle {
  setVoiceCommandHandler: (handler: () => (() => void)) => void;
}

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = forwardRef<DashboardLayoutHandle, DashboardLayoutProps>(({ children }, ref) => {
  const [voiceCommandHandler, setVoiceCommandHandler] = useState<(() => void) | null>(null);

  useImperativeHandle(ref, () => ({
    setVoiceCommandHandler: (handler: () => (() => void)) => {
       // We need to wrap it in a function to pass it down
       setVoiceCommandHandler(handler);
    }
  }));

  return (
    <DynamicSidebarWithProvider onVoiceCommand={voiceCommandHandler ? voiceCommandHandler() : undefined}>
      {children}
    </DynamicSidebarWithProvider>
  );
});

DashboardLayout.displayName = "DashboardLayout";

export { DashboardLayout };
