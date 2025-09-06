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
import EnhancedExternalDashboard from "./components/external/EnhancedExternalDashboard";
import ExternalRFPBoard from "./pages/ExternalRFPBoard";
import ExternalAnbieterBoard from "./pages/ExternalAnbieterBoard";
import OrganizationAdmin from "./pages/OrganizationAdmin";
import { AuthProvider } from "./hooks/useAuth";
import { ExternalAuthProvider } from "./hooks/useExternalAuth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/org-admin" element={<OrganizationAdmin />} />
            <Route path="/rfps" element={<RFPs />} />
            <Route path="/rfp" element={<RFPCreation />} />
            <Route path="/rfp-creation" element={<RFPCreation />} />
            <Route path="/auctions" element={<Auctions />} />
            <Route path="/auctions/:id/live" element={<LiveAuction />} />
            <Route path="/ma-template" element={<Mandates />} />
            <Route path="/mandates" element={<Mandates />} />
            <Route path="/mandates/:id" element={<MandateBoard />} />
            <Route path="/vorlagen" element={<Vorlagen />} />
            <Route path="/template-workflow/:id" element={<TemplateWorkflow />} />
            <Route path="/proposals" element={<ProposalComparison />} />
            <Route path="/providers" element={<ProviderOverview />} />
            
            {/* External user routes with separate auth context */}
            <Route path="/external/auth" element={
              <ExternalAuthProvider>
                <ExternalAuth />
              </ExternalAuthProvider>
            } />
            <Route path="/external/dashboard" element={
              <ExternalAuthProvider>
                <ExternalDashboard />
              </ExternalAuthProvider>
            } />
            <Route path="/external/dashboard-enhanced" element={
              <ExternalAuthProvider>
                <EnhancedExternalDashboard />
              </ExternalAuthProvider>
            } />
            <Route path="/external/rfp/:rfpId/board" element={
              <ExternalAuthProvider>
                <ExternalRFPBoard />
              </ExternalAuthProvider>
            } />
            <Route path="/external/anbieter-board/:rfpId/:anbieterId" element={
              <ExternalAuthProvider>
                <ExternalAnbieterBoard />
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
