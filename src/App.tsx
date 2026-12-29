import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthPage } from "./pages/AuthPage";
import { CareLibraryPage } from "./pages/CareLibraryPage";
import { DashboardPage } from "./pages/DashboardPage";
import { PetDetailPage } from "./pages/PetDetailPage";
import { PetsPage } from "./pages/PetsPage";
import { RemindersPage, SettingsPage } from "./pages/RemindersSettingsPage";
import { VetPortalPage } from "./pages/VetPortalPage";

const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFFBF5] text-sm font-semibold text-stone-500">
        Waking up Lilly... 🐾
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const isVet = user.role === "vet_doctor";

  return (
    <Layout>
      <Routes>
        <Route path="/" element={isVet ? <VetPortalPage /> : <DashboardPage />} />
        <Route path="/pets" element={isVet ? <VetPortalPage /> : <PetsPage />} />
        <Route path="/pets/:id" element={isVet ? <VetPortalPage /> : <PetDetailPage />} />
        <Route path="/library" element={<CareLibraryPage />} />
        <Route path="/reminders" element={isVet ? <VetPortalPage /> : <RemindersPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
