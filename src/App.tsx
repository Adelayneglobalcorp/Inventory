import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Properties from "@/pages/Properties";
import Admin from "@/pages/Admin";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import NotFound from "./pages/NotFound";
import FixFlipCalculatorPage from "@/fix-flip/FixFlipCalculatorPage";
import FixFlipDealsPage from "@/fix-flip/FixFlipDealsPage";
import FixFlipProjectManagerHub from "@/fix-flip/FixFlipProjectManagerHub";
import FixFlipProjectManagerPage from "@/fix-flip/FixFlipProjectManagerPage";
import Financing from "@/pages/Financing";
import { PropertyForm } from "@/components/PropertyForm";
import PropertyDetail from "@/components/properties/PropertyDetail";
import { InventoryCard } from "@/components/properties/InventoryCard";
import PublicProperty from "@/pages/PublicProperty";
import type { Property } from "@/types/property";

const PENDING_SAMPLE = {
  id: 'demo', title: '1424 NW 2nd Ave', address: '1424 NW 2nd Ave', city: 'Fort Lauderdale', state: 'FL', zip_code: '33311',
  price: 339990, arv: null, roi: null, bedrooms: 3, bathrooms: 2, sqft: 1358, year_built: 1970, status: 'available',
  property_type: 'Single Family', description: 'Demo', image_url: '', gallery: [], rehab_cost: null, monthly_rent: null,
  created_at: '', updated_at: '',
} as Property;

const PropertyFormPreview = () => {
  const [draft, setDraft] = useState<Property | null>(null);
  const imported = !!draft?.address;
  const shown = imported ? draft : PENDING_SAMPLE;
  return (
    <div className="min-h-screen bg-background p-4 md:p-8 space-y-4">
      <p className="max-w-4xl mx-auto rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-700">
        Modo prueba local · Local test mode — no se guarda nada / nothing is saved.
      </p>
      <PropertyForm previewOnly onPreviewChange={setDraft} />
      <div className="max-w-4xl mx-auto space-y-4 rounded-xl border p-4">
        <p className="text-sm font-semibold">
          {imported
            ? 'Así se verá la propiedad que importaste (con sus fotos y su PDF) / Preview of the imported property'
            : 'Ejemplo sin fotos: importa un mensaje arriba para ver la propiedad real / Sample without photos'}
        </p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5 sm:gap-6">
          <InventoryCard property={shown} admin />
          <InventoryCard property={{ ...shown, title: 'Casa familiar con piscina cerca de la playa', price: 1249000, arv: 1900000, monthly_rent: 12500 }} canShowInterest />
          <InventoryCard property={{ ...shown, status: 'sold' }} />
        </div>
        <PropertyDetail property={shown} open pureContent onClose={() => {}} />
      </div>
    </div>
  );
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            {/* Enlace público que se comparte por WhatsApp: solo vista, sin sesión */}
            <Route path="/p/:lang/:id/:ref?" element={<PublicProperty />} />
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/properties" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/calculator" element={<FixFlipCalculatorPage />} />
              <Route path="/deals" element={<FixFlipDealsPage />} />
              <Route path="/project-manager" element={<FixFlipProjectManagerHub />} />
              <Route path="/project-manager/:dealId" element={<FixFlipProjectManagerPage />} />
              <Route path="/financing" element={<Financing />} />
              <Route path="/admin" element={<Admin />} />
            </Route>
            {/* Solo en local (npm run dev): probar «Importar desde WhatsApp» sin sesión ni guardar. No existe en producción. */}
            {import.meta.env.DEV && <Route path="/prueba-importar" element={<PropertyFormPreview />} />}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
