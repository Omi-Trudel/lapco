import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Demo from "./pages/Demo";
import Index from "./pages/Index";
import RFPCreation from "./pages/RFPCreation";
import Auctions from "./pages/Auctions";
import LiveAuction from "./pages/LiveAuction";
import MATemplate from "./pages/MATemplate";
import ProposalComparison from "./pages/ProposalComparison";
import ProviderOverview from "./pages/ProviderOverview";
import AnbieterDetails from "./pages/AnbieterDetails";
import RateCards from "./pages/RateCards";
import Messages from "./pages/Messages";
import KYCPortal from "./pages/KYCPortal";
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
import ExternalRFPRedirect from "./pages/ExternalRFPRedirect";
import ExternalAnbieterBoard from "./pages/ExternalAnbieterBoard";
import AuctionAuth from "./pages/AuctionAuth";
import AuctionLobby from "./pages/AuctionLobby";
import LiveAuctionDashboard from "./components/auctions/live/LiveAuctionDashboard";
import OrganizationAdmin from "./pages/OrganizationAdmin";
import LawFirmProfiles from "./pages/LawFirmProfiles";
import LawFirmSearch from "./pages/LawFirmSearch";
import LawFirmProfile from "./pages/LawFirmProfile";
import LawyerProfile from "./pages/LawyerProfile";
import LawFirmDashboard from "./pages/LawFirmDashboard";
import SunshineRepairAdmin from "./pages/SunshineRepairAdmin";
import InvoiceManagement from "./pages/InvoiceManagement";
import Budget from "./pages/Budget";
import LPMProject from "./pages/LPMProject";
import ExternalLPMProject from "./pages/ExternalLPMProject";
import { AuthProvider } from "./hooks/useAuth";
import { ExternalAuthProvider } from "./hooks/useExternalAuth";
import { OrganizationProvider } from "./providers/OrganizationProvider";
import { ProviderContextProvider } from "./providers/ProviderContextProvider";

const App = () => (
    <AuthProvider>
      <ProviderContextProvider>
        <OrganizationProvider>
          <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/org-admin" element={<OrganizationAdmin />} />
            <Route path="/sunshine-repair" element={<SunshineRepairAdmin />} />
            <Route path="/rfps" element={<RFPs />} />
            <Route path="/rfp" element={<RFPCreation />} />
            <Route path="/rfp-creation" element={<RFPCreation />} />
            <Route path="/auctions" element={<Auctions />} />
            <Route path="/auctions/:id/live" element={<LiveAuction />} />
            <Route path="/auction-dashboard/:id" element={<LiveAuctionDashboard />} />
            <Route path="/ma-template" element={<Mandates />} />
            <Route path="/mandates" element={<Mandates />} />
            <Route path="/mandates/:id" element={<MandateBoard />} />
            <Route path="/vorlagen" element={<Vorlagen />} />
            <Route path="/template-workflow/:id" element={<TemplateWorkflow />} />
            <Route path="/proposals" element={<ProposalComparison />} />
            <Route path="/providers" element={<ProviderOverview />} />
            <Route path="/providers/:id" element={<AnbieterDetails />} />
            <Route path="/rate-cards" element={<RateCards />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/kyc-portal" element={<KYCPortal />} />
            <Route path="/invoices" element={<InvoiceManagement />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/mandates/:id/project" element={<LPMProject />} />
            
            {/* Law Firm Profiles routes */}
            <Route path="/kanzleiprofile" element={<LawFirmProfiles />} />
            <Route path="/kanzleiprofile/suche" element={<LawFirmSearch />} />
            <Route path="/kanzleiprofile/dashboard" element={<LawFirmDashboard />} />
            <Route path="/kanzleiprofile/:id" element={<LawFirmProfile />} />
            <Route path="/kanzleiprofile/:firmId/anwaelte/:lawyerId" element={<LawyerProfile />} />
            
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
                <ExternalRFPRedirect />
              </ExternalAuthProvider>
            } />
            <Route path="/external/anbieter-board/:rfpId/:anbieterId" element={
              <ExternalAuthProvider>
                <ExternalAnbieterBoard />
              </ExternalAuthProvider>
            } />
            
            <Route path="/external/mandate/:id/project" element={
              <ExternalAuthProvider>
                <ExternalLPMProject />
              </ExternalAuthProvider>
            } />
            
            {/* Auction authentication routes */}
            <Route path="/auction-auth" element={
              <ExternalAuthProvider>
                <AuctionAuth />
              </ExternalAuthProvider>
            } />
            <Route path="/auctions/:auctionId/lobby" element={
              <ExternalAuthProvider>
                <AuctionLobby />
              </ExternalAuthProvider>
            } />
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
          </TooltipProvider>
        </OrganizationProvider>
      </ProviderContextProvider>
    </AuthProvider>
);

export default App;
