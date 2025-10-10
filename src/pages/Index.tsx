import { useState } from "react";
import Hero from "@/components/Hero";
import Dashboard from "@/components/Dashboard";
import SymptomChecker from "@/components/SymptomChecker";
import HealthReports from "@/components/HealthReports";
import EmergencyPanel from "@/components/EmergencyPanel";
import NearbyFacilities from "@/components/NearbyFacilities";
import { Button } from "@/components/ui/button";
import { Activity, FileText, Stethoscope, MapPin, Phone } from "lucide-react";

const Index = () => {
  const [activeView, setActiveView] = useState<"hero" | "dashboard" | "symptoms" | "reports" | "map" | "emergency">("hero");

  if (activeView === "hero") {
    return <Hero onGetStarted={() => setActiveView("dashboard")} />;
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
              <h1 className="text-xl font-bold">HealthStation</h1>
            </div>
            <div className="flex gap-2">
              <Button
                variant={activeView === "dashboard" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("dashboard")}
              >
                <Activity className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant={activeView === "symptoms" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("symptoms")}
              >
                <Stethoscope className="w-4 h-4 mr-2" />
                Symptoms
              </Button>
              <Button
                variant={activeView === "reports" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("reports")}
              >
                <FileText className="w-4 h-4 mr-2" />
                Reports
              </Button>
              <Button
                variant={activeView === "map" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveView("map")}
              >
                <MapPin className="w-4 h-4 mr-2" />
                Facilities
              </Button>
              <Button
                variant={activeView === "emergency" ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveView("emergency")}
              >
                <Phone className="w-4 h-4 mr-2" />
                Emergency
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {activeView === "dashboard" && <Dashboard />}
        {activeView === "symptoms" && <SymptomChecker />}
        {activeView === "reports" && <HealthReports />}
        {activeView === "map" && <NearbyFacilities />}
        {activeView === "emergency" && <EmergencyPanel />}
      </main>
    </div>
  );
};

export default Index;
