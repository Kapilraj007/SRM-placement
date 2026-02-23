import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetail";
import CompanyHiringRounds from "./pages/CompanyHiringRounds";
import CompanySkillSets from "./pages/CompanySkillSets";
import CompanyInnovx from "./pages/CompanyInnovx";
import HiringSkillsGlobal from "./pages/HiringSkillsGlobal";
import HiringRoundsGlobal from "./pages/HiringRoundsGlobal";
import InnovxGlobal from "./pages/InnovxGlobal";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/:id" element={<CompanyDetail />} />
            <Route path="/companies/:id/skills" element={<CompanySkillSets />} />
            <Route path="/companies/:id/process" element={<CompanyHiringRounds />} />
            <Route path="/companies/:id/innovx" element={<CompanyInnovx />} />
            <Route path="/hiring-skills" element={<HiringSkillsGlobal />} />
            <Route path="/hiring-rounds" element={<HiringRoundsGlobal />} />
            <Route path="/innovx" element={<InnovxGlobal />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
