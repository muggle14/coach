import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CommandPalette } from "@/components/CommandPalette";
import { QuickCaptureBubble } from "@/components/QuickCaptureBubble";
import { HelpModal } from "@/components/HelpModal";
import { GlobalNav } from "@/components/GlobalNav";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";
import Session from "./pages/Session";
import Pulse from "./pages/Pulse";
import Themes from "./pages/Themes";
import Winbook from "./pages/Winbook";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import StrategyOnboarding from "./pages/StrategyOnboarding";
import StrategyWarmup from "./pages/StrategyWarmup";
import StrategyLive from "./pages/StrategyLive";
import StrategyDebrief from "./pages/StrategyDebrief";

const queryClient = new QueryClient();

const App = () => {
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        const target = e.target as HTMLElement;
        const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
        if (!isInput) {
          e.preventDefault();
          setShowHelp(true);
        }
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <GlobalNav />
          <CommandPalette />
          <QuickCaptureBubble />
          <HelpModal open={showHelp} onOpenChange={setShowHelp} />
          <Routes>
            <Route path="/" element={<Pulse />} />
            
            {/* Main Coach Routes */}
            <Route path="/pulse" element={<Pulse />} />
            <Route path="/onboarding" element={<StrategyOnboarding />} />
            <Route path="/warmup" element={<StrategyWarmup />} />
            <Route path="/live" element={<StrategyLive />} />
            <Route path="/debrief" element={<StrategyDebrief />} />
            
            {/* Additional Pages */}
            <Route path="/home" element={<Index />} />
            <Route path="/themes" element={<Themes />} />
            <Route path="/winbook" element={<Winbook />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
