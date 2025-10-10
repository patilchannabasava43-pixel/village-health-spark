import { Button } from "@/components/ui/button";
import { Activity, Heart, Brain, MapPin, Sun, Smartphone } from "lucide-react";

interface HeroProps {
  onGetStarted: () => void;
}

const Hero = ({ onGetStarted }: HeroProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
            <Sun className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">Solar-Powered • AI-Driven • Offline-First</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            Your <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Mini Hospital</span> in a Box
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Advanced healthcare for rural communities. Check vital signs, get AI-powered health insights, 
            and connect to emergency services — even without internet.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              onClick={onGetStarted}
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
            >
              <Activity className="w-5 h-5 mr-2" />
              Start Health Check
            </Button>
            <Button size="lg" variant="outline">
              <Smartphone className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-5xl mx-auto">
          <FeatureCard
            icon={<Heart className="w-8 h-8" />}
            title="Vital Signs Monitoring"
            description="Blood pressure, heart rate, SpO₂, temperature, and more"
            gradient="from-red-500 to-pink-500"
          />
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title="AI Health Diagnostics"
            description="Smart triage, symptom checking, and predictive alerts"
            gradient="from-primary to-blue-600"
          />
          <FeatureCard
            icon={<MapPin className="w-8 h-8" />}
            title="Emergency Services"
            description="Connect to doctors, find hospitals, call ambulances"
            gradient="from-secondary to-green-600"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
          <StatCard label="Languages Supported" value="10+" />
          <StatCard label="Health Checks/Day" value="500+" />
          <StatCard label="Villages Served" value="250+" />
          <StatCard label="Lives Impacted" value="50K+" />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, gradient }: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  gradient: string;
}) => (
  <div className="group relative overflow-hidden bg-card rounded-2xl p-6 border border-border hover:shadow-elevated transition-all duration-300">
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />
    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} text-white mb-4`}>
      {icon}
    </div>
    <h3 className="text-lg font-semibold mb-2">{title}</h3>
    <p className="text-sm text-muted-foreground">{description}</p>
  </div>
);

const StatCard = ({ label, value }: { label: string; value: string }) => (
  <div className="text-center p-6 bg-card rounded-xl border border-border">
    <div className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
      {value}
    </div>
    <div className="text-sm text-muted-foreground mt-1">{label}</div>
  </div>
);

export default Hero;
