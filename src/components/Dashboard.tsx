import { Card } from "@/components/ui/card";
import { Heart, Thermometer, Activity, Droplet, Brain, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Health Dashboard</h2>
        <p className="text-muted-foreground">Real-time vital signs monitoring</p>
      </div>

      {/* Vital Signs Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <VitalSignCard
          icon={<Heart className="w-6 h-6" />}
          label="Heart Rate"
          value="72"
          unit="bpm"
          status="normal"
          gradient="from-red-500 to-pink-500"
          range="60-100 bpm"
        />
        <VitalSignCard
          icon={<Activity className="w-6 h-6" />}
          label="Blood Pressure"
          value="120/80"
          unit="mmHg"
          status="normal"
          gradient="from-blue-500 to-cyan-500"
          range="90-120 / 60-80"
        />
        <VitalSignCard
          icon={<Droplet className="w-6 h-6" />}
          label="SpO₂ Level"
          value="98"
          unit="%"
          status="normal"
          gradient="from-blue-600 to-blue-400"
          range=">95%"
        />
        <VitalSignCard
          icon={<Thermometer className="w-6 h-6" />}
          label="Temperature"
          value="36.8"
          unit="°C"
          status="normal"
          gradient="from-orange-500 to-red-500"
          range="36.1-37.2°C"
        />
        <VitalSignCard
          icon={<Brain className="w-6 h-6" />}
          label="Stress Level"
          value="Low"
          unit=""
          status="normal"
          gradient="from-purple-500 to-pink-500"
          range="Monitor daily"
        />
        <VitalSignCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Health Score"
          value="85"
          unit="/100"
          status="good"
          gradient="from-green-500 to-emerald-500"
          range="Track progress"
        />
      </div>

      {/* AI Insights */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
            <Brain className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">AI Health Insights</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Your vital signs are within normal ranges. Keep maintaining a healthy lifestyle with regular exercise and balanced nutrition.
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Health</span>
                <span className="font-medium text-secondary">Excellent</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-4 hover:shadow-card transition-shadow cursor-pointer border-primary/20 hover:border-primary/40">
          <div className="text-center space-y-2">
            <Activity className="w-8 h-8 mx-auto text-primary" />
            <h4 className="font-semibold">New Check-up</h4>
            <p className="text-xs text-muted-foreground">Start vital signs measurement</p>
          </div>
        </Card>
        <Card className="p-4 hover:shadow-card transition-shadow cursor-pointer border-secondary/20 hover:border-secondary/40">
          <div className="text-center space-y-2">
            <Brain className="w-8 h-8 mx-auto text-secondary" />
            <h4 className="font-semibold">AI Analysis</h4>
            <p className="text-xs text-muted-foreground">Get health recommendations</p>
          </div>
        </Card>
        <Card className="p-4 hover:shadow-card transition-shadow cursor-pointer border-accent/20 hover:border-accent/40">
          <div className="text-center space-y-2">
            <TrendingUp className="w-8 h-8 mx-auto text-accent" />
            <h4 className="font-semibold">View Trends</h4>
            <p className="text-xs text-muted-foreground">Track your health over time</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

const VitalSignCard = ({ 
  icon, 
  label, 
  value, 
  unit, 
  status, 
  gradient,
  range 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  unit: string; 
  status: string;
  gradient: string;
  range: string;
}) => (
  <Card className="p-6 hover:shadow-card transition-all duration-300">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white`}>
        {icon}
      </div>
      <span className={`text-xs px-2 py-1 rounded-full ${
        status === "normal" || status === "good" 
          ? "bg-secondary/10 text-secondary" 
          : "bg-accent/10 text-accent"
      }`}>
        {status}
      </span>
    </div>
    <h3 className="text-sm font-medium text-muted-foreground mb-1">{label}</h3>
    <div className="flex items-baseline gap-1 mb-2">
      <span className="text-3xl font-bold">{value}</span>
      <span className="text-sm text-muted-foreground">{unit}</span>
    </div>
    <p className="text-xs text-muted-foreground">{range}</p>
  </Card>
);

export default Dashboard;
