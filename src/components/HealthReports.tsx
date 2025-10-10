import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Calendar, TrendingUp, Heart, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const HealthReports = () => {
  const reports = [
    {
      id: 1,
      date: "2025-01-08",
      type: "Full Health Check",
      status: "Normal",
      vitals: { bp: "120/80", hr: 72, spo2: 98, temp: 36.8 }
    },
    {
      id: 2,
      date: "2025-01-05",
      type: "Symptom Analysis",
      status: "Reviewed",
      symptoms: "Mild headache, fatigue"
    },
    {
      id: 3,
      date: "2025-01-01",
      type: "Full Health Check",
      status: "Normal",
      vitals: { bp: "118/78", hr: 70, spo2: 99, temp: 36.6 }
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Health Reports</h2>
          <p className="text-muted-foreground">View and download your medical history</p>
        </div>
        <Button className="bg-gradient-to-r from-primary to-secondary">
          <Download className="w-4 h-4 mr-2" />
          Export All
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-blue-500 text-white">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">12</p>
              <p className="text-sm text-muted-foreground">Total Reports</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-secondary to-green-500 text-white">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">85%</p>
              <p className="text-sm text-muted-foreground">Health Score</p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">30</p>
              <p className="text-sm text-muted-foreground">Days Tracked</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {reports.map((report) => (
          <Card key={report.id} className="p-6 hover:shadow-card transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex gap-4 flex-1">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold">{report.type}</h3>
                    <Badge variant="outline">{report.status}</Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(report.date).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}</span>
                  </div>
                  
                  {report.vitals && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <VitalDisplay icon={<Activity />} label="BP" value={report.vitals.bp} />
                      <VitalDisplay icon={<Heart />} label="HR" value={`${report.vitals.hr} bpm`} />
                      <VitalDisplay icon={<Activity />} label="SpO₂" value={`${report.vitals.spo2}%`} />
                      <VitalDisplay icon={<Activity />} label="Temp" value={`${report.vitals.temp}°C`} />
                    </div>
                  )}
                  
                  {report.symptoms && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Symptoms:</strong> {report.symptoms}
                    </p>
                  )}
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </Card>
        ))}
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
