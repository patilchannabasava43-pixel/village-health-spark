import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brain, Send, AlertCircle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleAnalyze = () => {
    setAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setResult({
        severity: "moderate",
        conditions: [
          { name: "Common Cold", probability: 75, urgency: "low" },
          { name: "Seasonal Allergy", probability: 60, urgency: "low" },
          { name: "Viral Infection", probability: 45, urgency: "moderate" }
        ],
        recommendations: [
          "Get plenty of rest",
          "Stay hydrated",
          "Monitor temperature",
          "Consider seeing a doctor if symptoms worsen"
        ]
      });
      setAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">AI Symptom Checker</h2>
        <p className="text-muted-foreground">Describe your symptoms and get instant AI-powered health insights</p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">What are you experiencing?</label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., fever, headache, cough..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={handleAnalyze}
                disabled={!symptoms || analyzing}
                className="bg-gradient-to-r from-primary to-secondary"
              >
                {analyzing ? (
                  <Brain className="w-4 h-4 animate-pulse" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Analyze
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Common Symptoms Quick Select */}
          <div>
            <p className="text-sm font-medium mb-2">Common Symptoms:</p>
            <div className="flex flex-wrap gap-2">
              {["Fever", "Headache", "Cough", "Sore Throat", "Fatigue", "Nausea"].map((symptom) => (
                <Badge
                  key={symptom}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary/10"
                  onClick={() => setSymptoms(prev => prev ? `${prev}, ${symptom}` : symptom)}
                >
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {result && (
        <Card className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
              <Brain className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">AI Analysis Results</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Severity:</span>
                <Badge variant={result.severity === "high" ? "destructive" : "secondary"}>
                  {result.severity}
                </Badge>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Possible Conditions:</h4>
            <div className="space-y-2">
              {result.conditions.map((condition: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertCircle className={`w-5 h-5 ${
                      condition.urgency === "high" ? "text-destructive" : "text-primary"
                    }`} />
                    <div>
                      <p className="font-medium">{condition.name}</p>
                      <p className="text-xs text-muted-foreground">Probability: {condition.probability}%</p>
                    </div>
                  </div>
                  <Badge variant={condition.urgency === "high" ? "destructive" : "outline"}>
                    {condition.urgency}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Recommendations:</h4>
            <div className="space-y-2">
              {result.recommendations.map((rec: string, index: number) => (
                <div key={index} className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-secondary mt-0.5" />
                  <p className="text-sm">{rec}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-accent">Note:</strong> This is an AI-powered analysis and should not replace professional medical advice. 
              If symptoms persist or worsen, please consult a healthcare professional.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SymptomChecker;
