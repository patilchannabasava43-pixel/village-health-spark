import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, TrendingUp, Heart, Activity, Share2, FileSpreadsheet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

const HealthReports = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [doctorSummary, setDoctorSummary] = useState<any>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data, error } = await supabase
          .from('health_records')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setReports(data || []);
      }

      // Load offline data
      const offlineData = JSON.parse(localStorage.getItem('vitals_history') || '[]');
      if (offlineData.length > 0 && (!reports || reports.length === 0)) {
        setReports(offlineData.map((v: any, idx: number) => ({
          id: `offline-${idx}`,
          created_at: v.timestamp,
          vital_signs: v,
          is_emergency: false,
        })));
      }
    } catch (error: any) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateDoctorSummary = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      const { data, error } = await supabase.functions.invoke('generate-doctor-summary', {
        body: { 
          healthRecords: reports,
          patientInfo: profile
        }
      });

      if (error) throw error;
      setDoctorSummary(data);

      toast({
        title: t('success'),
        description: t('generateReport'),
      });
    } catch (error: any) {
      toast({
        title: t('error'),
        description: error.message || t('error'),
        variant: "destructive",
      });
    }
  };

  const shareReport = async (report: any) => {
    const reportText = `${t('healthReports')} - ${new Date(report.created_at).toLocaleDateString()}
${t('vitals')}: ${t('bloodPressure')}: ${report.vital_signs?.bp || 'N/A'}, ${t('heartRate')}: ${report.vital_signs?.hr || 'N/A'} ${t('bpm')}, ${t('oxygenLevel')}: ${report.vital_signs?.spo2 || 'N/A'}%, ${t('temperature')}: ${report.vital_signs?.temp || 'N/A'}°C
${report.symptoms ? `${t('symptoms')}: ${report.symptoms.join(', ')}` : ''}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: t('healthReports'),
          text: reportText,
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      navigator.clipboard.writeText(reportText);
      toast({
        title: t('success'),
        description: t('shareReport'),
      });
    }
  };

  const exportAllReports = () => {
    const csvContent = reports.map(r => {
      const vitals = r.vital_signs || {};
      return `${new Date(r.created_at).toLocaleDateString()},${vitals.bp || ''},${vitals.hr || ''},${vitals.spo2 || ''},${vitals.temp || ''}`;
    }).join('\n');
    
    const blob = new Blob([`Date,BP,HR,SpO2,Temperature\n${csvContent}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'health-reports.csv';
    a.click();
  };

  if (loading) {
    return <div className="text-center py-12">{t('loading')}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">{t('healthReports')}</h2>
          <p className="text-muted-foreground">{t('previousRecords')}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={generateDoctorSummary} variant="outline">
            <FileSpreadsheet className="w-4 h-4 mr-2" />
            {t('generateReport')}
          </Button>
          <Button onClick={exportAllReports} className="bg-gradient-to-r from-primary to-secondary">
            <Download className="w-4 h-4 mr-2" />
            {t('downloadReport')}
          </Button>
        </div>
      </div>

      {doctorSummary && (
        <Card className="p-6 bg-primary/5 border-primary/20">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-primary" />
            {t('recommendations')}
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <strong>{t('diagnosis')}:</strong>
              <p className="mt-1 text-muted-foreground">{doctorSummary.summary}</p>
            </div>
            {doctorSummary.keyFindings && (
              <div>
                <strong>{t('recommendations')}:</strong>
                <ul className="mt-1 space-y-1">
                  {doctorSummary.keyFindings.map((f: string, i: number) => (
                    <li key={i} className="text-muted-foreground">• {f}</li>
                  ))}
                </ul>
              </div>
            )}
            <Badge variant={
              doctorSummary.urgencyLevel === 'urgent' ? 'destructive' :
              doctorSummary.urgencyLevel === 'priority' ? 'secondary' : 'outline'
            }>
              {doctorSummary.urgencyLevel}
            </Badge>
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-primary/70 text-white">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{reports.length}</p>
              <p className="text-sm text-muted-foreground">{t('healthReports')}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 text-white">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {reports.filter(r => !r.is_emergency).length > 0 ? '85%' : 'N/A'}
              </p>
              <p className="text-sm text-muted-foreground">{t('healthOverview')}</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-accent to-accent/70 text-white">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {reports.length > 0 ? 
                  Math.ceil((new Date().getTime() - new Date(reports[reports.length - 1].created_at).getTime()) / (1000 * 60 * 60 * 24)) 
                  : 0}
              </p>
              <p className="text-sm text-muted-foreground">{t('recentActivity')}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {reports.length === 0 ? (
          <Card className="p-12 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-semibold mb-2">{t('noRecords')}</h3>
            <p className="text-sm text-muted-foreground">
              {t('recordVitals')}
            </p>
          </Card>
        ) : (
          reports.map((report) => (
            <Card key={report.id} className="p-6 hover:shadow-card transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex gap-4 flex-1">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{t('healthReports')}</h3>
                      {report.is_emergency && <Badge variant="destructive">{t('emergency')}</Badge>}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(report.created_at).toLocaleDateString('en-IN', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}</span>
                    </div>
                    
                    {report.vital_signs && Object.keys(report.vital_signs).length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        {report.vital_signs.bp && <VitalDisplay icon={<Activity />} label={t('bloodPressure')} value={report.vital_signs.bp} />}
                        {report.vital_signs.hr && <VitalDisplay icon={<Heart />} label={t('heartRate')} value={`${report.vital_signs.hr} ${t('bpm')}`} />}
                        {report.vital_signs.spo2 && <VitalDisplay icon={<Activity />} label={t('oxygenLevel')} value={`${report.vital_signs.spo2}%`} />}
                        {report.vital_signs.temp && <VitalDisplay icon={<Activity />} label={t('temperature')} value={`${report.vital_signs.temp}°C`} />}
                      </div>
                    )}
                    
                    {report.symptoms && report.symptoms.length > 0 && (
                      <p className="text-sm text-muted-foreground">
                        <strong>{t('symptoms')}:</strong> {report.symptoms.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => shareReport(report)}>
                    <Share2 className="w-4 h-4 mr-2" />
                    {t('shareReport')}
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

const VitalDisplay = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center gap-2 text-sm">
    <div className="text-primary">{icon}</div>
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  </div>
);

export default HealthReports;
