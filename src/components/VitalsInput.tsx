import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Thermometer, Activity, Droplet, Save, AlertCircle, Stethoscope } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

const VitalsInput = () => {
  const [vitals, setVitals] = useState({
    systolic: "",
    diastolic: "",
    heartRate: "",
    spo2: "",
    temperature: "",
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const analyzeVitals = () => {
    const alerts = [];
    
    if (parseInt(vitals.systolic) > 140 || parseInt(vitals.diastolic) > 90) {
      alerts.push({ type: "danger", message: "High Blood Pressure detected" });
    }
    if (parseInt(vitals.heartRate) > 100 || parseInt(vitals.heartRate) < 60) {
      alerts.push({ type: "warning", message: "Abnormal Heart Rate" });
    }
    if (parseInt(vitals.spo2) < 95) {
      alerts.push({ type: "danger", message: "Low Oxygen Saturation" });
    }
    if (parseFloat(vitals.temperature) > 37.5) {
      alerts.push({ type: "warning", message: "Elevated Temperature" });
    }
    
    return alerts;
  };

  const handleSave = async () => {
    if (!vitals.systolic || !vitals.diastolic || !vitals.heartRate || !vitals.spo2 || !vitals.temperature) {
      toast({
        title: "Incomplete Data",
        description: "Please fill in all vital signs",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const alerts = analyzeVitals();

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const vitalData = {
          bp: `${vitals.systolic}/${vitals.diastolic}`,
          hr: parseInt(vitals.heartRate),
          spo2: parseInt(vitals.spo2),
          temp: parseFloat(vitals.temperature),
        };

        await supabase.from('health_records').insert({
          user_id: user.id,
          vital_signs: vitalData,
          symptoms: alerts.map(a => a.message),
          is_emergency: alerts.some(a => a.type === "danger"),
        });

        // Also save to localStorage for offline
        const offlineData = JSON.parse(localStorage.getItem('vitals_history') || '[]');
        offlineData.push({ ...vitalData, timestamp: new Date().toISOString() });
        localStorage.setItem('vitals_history', JSON.stringify(offlineData));
      }

      toast({
        title: alerts.length > 0 ? "⚠️ Vitals Recorded with Alerts" : "✓ Vitals Saved Successfully",
        description: alerts.length > 0 ? alerts[0].message : "Your health data has been recorded",
      });

      if (alerts.some(a => a.type === "danger")) {
        toast({
          title: "🚨 Emergency Alert",
          description: "Abnormal vitals detected. Consider seeking immediate medical attention.",
          variant: "destructive",
        });
      }

      setVitals({
        systolic: "",
        diastolic: "",
        heartRate: "",
        spo2: "",
        temperature: "",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save vitals",
        variant: "destructive",
      });
    }

    setSaving(false);
  };

  const alerts = analyzeVitals();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">Manual Vitals Input</h2>
        <p className="text-muted-foreground">Enter your health measurements manually</p>
      </div>

      {alerts.length > 0 && (
        <Card className="p-4 bg-destructive/5 border-destructive/20">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
            <div>
              <h4 className="font-semibold text-destructive mb-2">Health Alerts</h4>
              <ul className="space-y-1">
                {alerts.map((alert, idx) => (
                  <li key={idx} className="text-sm text-muted-foreground">
                    • {alert.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <div className="space-y-6">
          {/* Blood Pressure */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Activity className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">Blood Pressure</Label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="systolic" className="text-sm text-muted-foreground">Systolic</Label>
                <Input
                  id="systolic"
                  type="number"
                  placeholder="120"
                  value={vitals.systolic}
                  onChange={(e) => setVitals({ ...vitals, systolic: e.target.value })}
                  className="mt-1"
                />
                <span className="text-xs text-muted-foreground">mmHg</span>
              </div>
              <div>
                <Label htmlFor="diastolic" className="text-sm text-muted-foreground">Diastolic</Label>
                <Input
                  id="diastolic"
                  type="number"
                  placeholder="80"
                  value={vitals.diastolic}
                  onChange={(e) => setVitals({ ...vitals, diastolic: e.target.value })}
                  className="mt-1"
                />
                <span className="text-xs text-muted-foreground">mmHg</span>
              </div>
            </div>
          </div>

          {/* Heart Rate */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-destructive/10 text-destructive">
                <Heart className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">Heart Rate</Label>
            </div>
            <Input
              type="number"
              placeholder="72"
              value={vitals.heartRate}
              onChange={(e) => setVitals({ ...vitals, heartRate: e.target.value })}
            />
            <span className="text-xs text-muted-foreground">beats per minute (bpm)</span>
          </div>

          {/* SpO2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                <Droplet className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">Oxygen Saturation (SpO₂)</Label>
            </div>
            <Input
              type="number"
              placeholder="98"
              value={vitals.spo2}
              onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
              max="100"
            />
            <span className="text-xs text-muted-foreground">percentage (%)</span>
          </div>

          {/* Temperature */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-accent/10 text-accent">
                <Thermometer className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">Body Temperature</Label>
            </div>
            <Input
              type="number"
              step="0.1"
              placeholder="36.8"
              value={vitals.temperature}
              onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
            />
            <span className="text-xs text-muted-foreground">degrees Celsius (°C)</span>
          </div>

          <Button 
            onClick={handleSave} 
            disabled={saving}
            className="w-full bg-gradient-to-r from-primary to-secondary"
            size="lg"
          >
            {saving ? (
              <>
                <Stethoscope className="w-5 h-5 mr-2 animate-pulse" />
                Analyzing & Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Save Vitals
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Quick Reference */}
      <Card className="p-4 bg-muted/50">
        <h4 className="font-semibold mb-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-primary" />
          Normal Ranges Reference
        </h4>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Blood Pressure:</span>
            <Badge variant="outline">90-120 / 60-80 mmHg</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Heart Rate:</span>
            <Badge variant="outline">60-100 bpm</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">SpO₂:</span>
            <Badge variant="outline">&gt;95%</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Temperature:</span>
            <Badge variant="outline">36.1-37.2°C</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VitalsInput;
