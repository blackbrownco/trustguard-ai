import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dashboard } from "@/pages/Dashboard";
import { VendorsPage } from "@/pages/VendorsPage";
import { VendorProfilePage } from "@/pages/VendorProfilePage";
import { AssessmentsPage } from "@/pages/AssessmentsPage";
import { QuestionnairePage } from "@/pages/QuestionnairePage";
import { AIAssistantPage } from "@/pages/AIAssistantPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { EmailSettingsPage } from "@/pages/EmailSettingsPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import NotFound from "./pages/NotFound";

// Protected route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

// Public route wrapper (redirects authenticated users)
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    {/* Public routes */}
    <Route 
      path="/login" 
      element={
        <PublicRoute>
          <LoginForm />
        </PublicRoute>
      } 
    />
    <Route 
      path="/register" 
      element={
        <PublicRoute>
          <RegisterForm />
        </PublicRoute>
      } 
    />
    
    {/* Protected routes */}
    <Route 
      path="/" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/vendors" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <VendorsPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/vendors/:id" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <VendorProfilePage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/assessments" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <AssessmentsPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/questionnaire" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <QuestionnairePage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/ai-assistant" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <AIAssistantPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/settings" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <SettingsPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/email-settings" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <EmailSettingsPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/reports" 
      element={
        <ProtectedRoute>
          <AppLayout>
            <ReportsPage />
          </AppLayout>
        </ProtectedRoute>
      } 
    />
    
    {/* Catch all */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
