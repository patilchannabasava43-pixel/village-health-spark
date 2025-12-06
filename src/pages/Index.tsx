import { useState, useEffect } from "react";
import Hero from "@/components/Hero";
import Auth from "@/components/Auth";
import Dashboard from "@/components/Dashboard";
import SymptomChecker from "@/components/SymptomChecker";
import HealthReports from "@/components/HealthReports";
import EmergencyPanel from "@/components/EmergencyPanel";
import NearbyFacilities from "@/components/NearbyFacilities";
import CameraDetection from "@/components/CameraDetection";
import VitalsInput from "@/components/VitalsInput";
import WoundAnalysis from "@/components/WoundAnalysis";
import LanguageSelector from "@/components/LanguageSelector";
import { Button } from "@/components/ui/button";
import { Activity, FileText, Stethoscope, MapPin, Phone, LogOut, Camera, Heart, Image, Globe } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Session } from "@supabase/supabase-js";
import { useToast } from "@/hooks/use-toast";
import { LanguageProvider, useLanguage } from "@/contexts/LanguageContext";

const IndexContent = () => {
  const [activeView, setActiveView] = useState<"hero" | "auth" | "dashboard" | "symptoms" | "reports" | "map" | "emergency" | "camera" | "vitals" | "wound">("hero");
  const [session, setSession] = useState<Session | null>(null);
  const { toast } = useToast();
  const { t, isLanguageSelected, setIsLanguageSelected } = useLanguage();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);
        if (currentSession && activeView === "auth") {
          setActiveView("dashboard");
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, [activeView]);

  // Show language selector first - AFTER all hooks
  if (!isLanguageSelected) {
    return <LanguageSelector />;
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setActiveView("hero");
    toast({
      title: t('logout'),
      description: t('success'),
    });
  };

  const handleChangeLanguage = () => {
    setIsLanguageSelected(false);
  };

  if (activeView === "hero") {
    return <Hero onGetStarted={() => setActiveView(session ? "dashboard" : "auth")} />;
  }

  if (activeView === "auth") {
    return <Auth onAuthSuccess={() => setActiveView("dashboard")} />;
  }

  // Require auth for other views
  if (!session) {
    return <Auth onAuthSuccess={() => setActiveView("dashboard")} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-lg bg-card/80 border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold">{t('appName')}</h1>
            </div>
            <div className="flex gap-1 flex-wrap">
              <Button
                variant={activeView === "dashboard" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("dashboard")}
              >
                <Activity className="w-4 h-4 mr-1" />
                {t('dashboard')}
              </Button>
              <Button
                variant={activeView === "vitals" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("vitals")}
              >
                <Heart className="w-4 h-4 mr-1" />
                {t('vitals')}
              </Button>
              <Button
                variant={activeView === "symptoms" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("symptoms")}
              >
                <Stethoscope className="w-4 h-4 mr-1" />
                {t('symptoms')}
              </Button>
              <Button
                variant={activeView === "wound" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("wound")}
              >
                <Image className="w-4 h-4 mr-1" />
                {t('wound')}
              </Button>
              <Button
                variant={activeView === "camera" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("camera")}
              >
                <Camera className="w-4 h-4 mr-1" />
                {t('face')}
              </Button>
              <Button
                variant={activeView === "reports" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("reports")}
              >
                <FileText className="w-4 h-4 mr-1" />
                {t('reports')}
              </Button>
              <Button
                variant={activeView === "map" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("map")}
              >
                <MapPin className="w-4 h-4 mr-1" />
                {t('map')}
              </Button>
              <Button
                variant={activeView === "emergency" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveView("emergency")}
              >
                <Phone className="w-4 h-4 mr-1" />
                {t('sos')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleChangeLanguage}
                title={t('selectLanguage')}
              >
                <Globe className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title={t('logout')}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeView === "dashboard" && <Dashboard />}
        {activeView === "vitals" && <VitalsInput />}
        {activeView === "symptoms" && <SymptomChecker />}
        {activeView === "wound" && <WoundAnalysis />}
        {activeView === "camera" && <CameraDetection />}
        {activeView === "reports" && <HealthReports />}
        {activeView === "map" && <NearbyFacilities />}
        {activeView === "emergency" && <EmergencyPanel />}
      </main>
    </div>
  );
};

const Index = () => (
  <LanguageProvider>
    <IndexContent />
  </LanguageProvider>
);

export default Index;
