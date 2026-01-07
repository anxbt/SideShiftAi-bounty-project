import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { config } from "./lib/wagmi";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import CreateWidget from "./pages/CreateWidget";
import PaymentWidget from "./pages/PaymentWidget";
import SubscriptionStatus from "./pages/SubscriptionStatus";
import BillingLogs from "./pages/BillingLogs";
import TransactionHistory from "./pages/TransactionHistory";
import NotFound from "./pages/NotFound";

import Onboarding from "./pages/Onboarding";

import { AuthProvider } from "./context/AuthContext";

const queryClient = new QueryClient();

const App = () => (
  <WagmiProvider config={config}>
    <QueryClientProvider client={queryClient}>
      <RainbowKitProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/history" element={<TransactionHistory />} />
                <Route path="/widgets/new" element={<CreateWidget />} />
                <Route path="/pay/:widgetId" element={<PaymentWidget />} />
                <Route path="/subscription/:subscriptionId" element={<SubscriptionStatus />} />
                <Route path="/billing" element={<BillingLogs />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </RainbowKitProvider>
    </QueryClientProvider>
  </WagmiProvider>
);

export default App;
