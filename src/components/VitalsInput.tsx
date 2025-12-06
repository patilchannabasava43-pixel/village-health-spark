import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Thermometer, Activity, Droplet, Save, AlertCircle, Stethoscope } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();

  const analyzeVitals = () => {
    const alerts = [];
    
    if (parseInt(vitals.systolic) > 140 || parseInt(vitals.diastolic) > 90) {
      alerts.push({ type: "danger", message: t('abnormalAlert') + ": " + t('bloodPressure') });
    }
    if (parseInt(vitals.heartRate) > 100 || parseInt(vitals.heartRate) < 60) {
      alerts.push({ type: "warning", message: t('abnormalAlert') + ": " + t('heartRate') });
    }
    if (parseInt(vitals.spo2) < 95) {
      alerts.push({ type: "danger", message: t('abnormalAlert') + ": " + t('oxygenLevel') });
    }
    if (parseFloat(vitals.temperature) > 37.5) {
      alerts.push({ type: "warning", message: t('abnormalAlert') + ": " + t('temperature') });
    }
    
    return alerts;
  };

  const handleSave = async () => {
    if (!vitals.systolic || !vitals.diastolic || !vitals.heartRate || !vitals.spo2 || !vitals.temperature) {
      toast({
        title: t('error'),
        description: t('enterVitals'),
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
        title: alerts.length > 0 ? "⚠️ " + t('vitalsRecorded') : "✓ " + t('vitalsRecorded'),
        description: alerts.length > 0 ? alerts[0].message : t('success'),
      });

      if (alerts.some(a => a.type === "danger")) {
        toast({
          title: "🚨 " + t('emergency'),
          description: t('abnormalAlert'),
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
        title: t('error'),
        description: error.message || t('error'),
        variant: "destructive",
      });
    }

    setSaving(false);
  };

  const alerts = analyzeVitals();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">{t('enterVitals')}</h2>
        <p className="text-muted-foreground">{t('recordVitals')}</p>
      </div>

      {alerts.length > 0 && (
        <Card className="p-4 bg-destructive/5 border-destructive/20">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
            <div>
              <h4 className="font-semibold text-destructive mb-2">{t('abnormalAlert')}</h4>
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
              <Label className="text-base font-semibold">{t('bloodPressure')}</Label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="systolic" className="text-sm text-muted-foreground">{t('systolic')}</Label>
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
                <Label htmlFor="diastolic" className="text-sm text-muted-foreground">{t('diastolic')}</Label>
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
              <Label className="text-base font-semibold">{t('heartRate')}</Label>
            </div>
            <Input
              type="number"
              placeholder="72"
              value={vitals.heartRate}
              onChange={(e) => setVitals({ ...vitals, heartRate: e.target.value })}
            />
            <span className="text-xs text-muted-foreground">{t('bpm')}</span>
          </div>

          {/* SpO2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-secondary/10 text-secondary">
                <Droplet className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">{t('oxygenLevel')} (SpO₂)</Label>
            </div>
            <Input
              type="number"
              placeholder="98"
              value={vitals.spo2}
              onChange={(e) => setVitals({ ...vitals, spo2: e.target.value })}
              max="100"
            />
            <span className="text-xs text-muted-foreground">%</span>
          </div>

          {/* Temperature */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-accent/10 text-accent">
                <Thermometer className="w-5 h-5" />
              </div>
              <Label className="text-base font-semibold">{t('temperature')}</Label>
            </div>
            <Input
              type="number"
              step="0.1"
              placeholder="36.8"
              value={vitals.temperature}
              onChange={(e) => setVitals({ ...vitals, temperature: e.target.value })}
            />
            <span className="text-xs text-muted-foreground">°C</span>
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
                {t('analyzing')}
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                {t('saveVitals')}
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Quick Reference */}
      <Card className="p-4 bg-muted/50">
        <h4 className="font-semibold mb-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-primary" />
          {t('recommendations')}
        </h4>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('bloodPressure')}:</span>
            <Badge variant="outline">90-120 / 60-80 mmHg</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('heartRate')}:</span>
            <Badge variant="outline">60-100 {t('bpm')}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('oxygenLevel')}:</span>
            <Badge variant="outline">&gt;95%</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">{t('temperature')}:</span>
            <Badge variant="outline">36.1-37.2°C</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VitalsInput;
