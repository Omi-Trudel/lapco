import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import RFPCreation from "./pages/RFPCreation";
import Auctions from "./pages/Auctions";
import LiveAuction from "./pages/LiveAuction";
import MATemplate from "./pages/MATemplate";
import ProposalComparison from "./pages/ProposalComparison";
import ProviderOverview from "./pages/ProviderOverview";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import Mandates from "./pages/Mandates";
import MandateBoard from "./pages/MandateBoard";
import Vorlagen from "./pages/Vorlagen";
import TemplateWorkflow from "./pages/TemplateWorkflow";
import RFPs from "./pages/RFPs";
import ExternalAuth from "./pages/ExternalAuth";
import ExternalDashboard from "./pages/ExternalDashboard";
import ExternalRFPBoard from "./pages/ExternalRFPBoard";
import ExternalAnbieterBoard from "./pages/ExternalAnbieterBoard";
import { AuthProvider } from "./hooks/useAuth";
import { ExternalAuthProvider } from "./hooks/useExternalAuth";
import { AppLayout } from "./components/layout/AppLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AppLayout><Index /></AppLayout>} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<AppLayout><Admin /></AppLayout>} />
            <Route path="/rfps" element={<AppLayout><RFPs /></AppLayout>} />
            <Route path="/rfp" element={<AppLayout><RFPCreation /></AppLayout>} />
            <Route path="/rfp-creation" element={<AppLayout><RFPCreation /></AppLayout>} />
            <Route path="/auctions" element={<AppLayout><Auctions /></AppLayout>} />
            <Route path="/auctions/:id/live" element={<AppLayout><LiveAuction /></AppLayout>} />
            <Route path="/ma-template" element={<AppLayout><Mandates /></AppLayout>} />
            <Route path="/mandates" element={<AppLayout><Mandates /></AppLayout>} />
            <Route path="/mandates/:id" element={<AppLayout><MandateBoard /></AppLayout>} />
            <Route path="/vorlagen" element={<AppLayout><Vorlagen /></AppLayout>} />
            <Route path="/template-workflow/:id" element={<AppLayout><TemplateWorkflow /></AppLayout>} />
            <Route path="/proposals" element={<AppLayout><ProposalComparison /></AppLayout>} />
            <Route path="/providers" element={<AppLayout><ProviderOverview /></AppLayout>} />
            
            {/* External user routes with layout and separate auth context */}
            <Route path="/external/auth" element={
              <ExternalAuthProvider>
                <ExternalAuth />
              </ExternalAuthProvider>
            } />
            <Route path="/external/dashboard" element={
              <ExternalAuthProvider>
                <AppLayout><ExternalDashboard /></AppLayout>
              </ExternalAuthProvider>
            } />
            <Route path="/external/rfp/:rfpId/board" element={
              <ExternalAuthProvider>
                <AppLayout><ExternalRFPBoard /></AppLayout>
              </ExternalAuthProvider>
            } />
            <Route path="/external/anbieter-board/:rfpId/:anbieterId" element={
              <ExternalAuthProvider>
                <AppLayout><ExternalAnbieterBoard /></AppLayout>
              </ExternalAuthProvider>
            } />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
