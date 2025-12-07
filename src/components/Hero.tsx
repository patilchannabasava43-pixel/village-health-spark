import { Button } from "@/components/ui/button";
import { Activity, Heart, Brain, MapPin, Sun, Smartphone, Shield, Bell, Globe, Zap } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface HeroProps {
  onGetStarted: () => void;
}

const Hero = ({ onGetStarted }: HeroProps) => {
  const { t } = useLanguage();
  
  const coreFeatures = [
    { icon: <Shield className="w-4 h-4" />, text: t('earlyRiskDetection') || "Early risk detection through AI analysis" },
    { icon: <Brain className="w-4 h-4" />, text: t('distressPrediction') || "Distress prediction & health monitoring" },
    { icon: <Zap className="w-4 h-4" />, text: t('personalizedAdvice') || "Personalized health advice & recommendations" },
    { icon: <Bell className="w-4 h-4" />, text: t('smartAlerts') || "Smart alerts for critical health conditions" },
    { icon: <Globe className="w-4 h-4" />, text: t('multilingualSupport') || "Multilingual support in 12+ Indian languages" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
            <Sun className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">Solar-Powered • AI-Driven • Offline-First</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            {t('heroTitle')}
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('heroSubtitle')}
          </p>

          {/* Core Features List */}
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 max-w-2xl mx-auto">
            <ul className="space-y-3 text-left">
              {coreFeatures.map((feature, index) => (
                <li key={index} className="flex items-center gap-3 text-foreground/90">
                  <span className="flex-shrink-0 p-1.5 rounded-lg bg-primary/10 text-primary">
                    {feature.icon}
                  </span>
                  <span className="text-sm md:text-base">{feature.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={onGetStarted}
              className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
            >
              <Activity className="w-5 h-5 mr-2" />
              {t('getStarted')}
            </Button>
            <Button size="lg" variant="outline">
              <Smartphone className="w-5 h-5 mr-2" />
              {t('voiceGuidance')}
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
          <FeatureCard
            icon={<Heart className="w-8 h-8" />}
            title={t('vitals')}
            description={t('bloodPressure') + ", " + t('heartRate') + ", " + t('oxygenLevel') + ", " + t('temperature')}
            gradient="from-red-500 to-pink-500"
          />
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title={t('symptomChecker')}
            description={t('diagnosis') + ", " + t('recommendations') + ", " + t('severity')}
            gradient="from-primary to-blue-600"
          />
          <FeatureCard
            icon={<MapPin className="w-8 h-8" />}
            title={t('emergencyServices')}
            description={t('callDoctor') + ", " + t('findHospital') + ", " + t('callAmbulance')}
            gradient="from-secondary to-green-600"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
          <StatCard label={t('hospitals')} value="250+" />
          <StatCard label={t('clinics')} value="500+" />
          <StatCard label={t('pharmacies')} value="1000+" />
          <StatCard label={t('reports')} value="50K+" />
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
