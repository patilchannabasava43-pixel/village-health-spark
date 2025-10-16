import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, Eye, AlertTriangle, FileImage } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

const WoundAnalysis = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;

    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-wound', {
        body: { image }
      });

      if (error) throw error;

      setResult(data);

      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        await supabase.from('health_records').insert({
          user_id: user.id,
          vital_signs: {},
          symptoms: data.findings || ['Wound/skin analysis'],
          diagnosis: data,
          images: [image],
          is_emergency: data.requiresEmergency || false,
        });
      }

      toast({
        title: "Analysis Complete",
        description: "Wound/skin condition analyzed successfully",
      });

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: error.message || "Could not analyze image",
        variant: "destructive",
      });
    }

    setAnalyzing(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">Wound & Skin Analysis</h2>
        <p className="text-muted-foreground">AI-powered analysis of wounds, rashes, and skin conditions</p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          {!image ? (
            <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
              <FileImage className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                Upload a clear image of the affected area
              </p>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
              />
              <div className="flex gap-3 justify-center">
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gradient-to-r from-primary to-secondary"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <img
                src={image}
                alt="Uploaded"
                className="w-full rounded-lg"
              />
              <div className="absolute top-4 right-4">
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => {
                    setImage(null);
                    setResult(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {image && !result && (
            <Button
              onClick={analyzeImage}
              disabled={analyzing}
              className="w-full bg-gradient-to-r from-primary to-secondary"
              size="lg"
            >
              {analyzing ? (
                <>
                  <Eye className="w-4 h-4 mr-2 animate-pulse" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Analyze Condition
                </>
              )}
            </Button>
          )}

          <Card className="p-4 bg-accent/10 border-accent/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-accent mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-accent mb-1">What we analyze:</p>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Wound severity and type</li>
                  <li>• Skin rashes and discoloration</li>
                  <li>• Infection indicators</li>
                  <li>• Healing progress tracking</li>
                  <li>• Medical report images (prescriptions, test results)</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </Card>

      {result && (
        <Card className="p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
              <Eye className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">Analysis Results</h3>
              
              {result.severity && (
                <div className="mb-3">
                  <Badge variant={
                    result.severity === 'minor' ? 'outline' : 
                    result.severity === 'moderate' ? 'secondary' : 
                    'destructive'
                  }>
                    Severity: {result.severity}
                  </Badge>
                </div>
              )}

              {result.findings && (
                <div className="space-y-2 mb-4">
                  <h4 className="font-medium">Observations:</h4>
                  <ul className="space-y-1">
                    {result.findings.map((finding: string, idx: number) => (
                      <li key={idx} className="text-sm text-muted-foreground p-2 bg-muted rounded">
                        • {finding}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.recommendations && (
                <div className="space-y-2">
                  <h4 className="font-medium">Recommendations:</h4>
                  <ul className="space-y-1">
                    {result.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="text-sm text-muted-foreground p-2 bg-secondary/10 rounded">
                        ✓ {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.requiresEmergency && (
                <Card className="p-4 bg-destructive/10 border-destructive/20 mt-4">
                  <div className="flex items-center gap-2 text-destructive font-semibold">
                    <AlertTriangle className="w-5 h-5" />
                    Seek immediate medical attention
                  </div>
                </Card>
              )}
            </div>
          </div>
        </Card>
      )}

      <Card className="p-4 bg-primary/5 border-primary/20">
        <p className="text-sm text-muted-foreground">
          <strong>Disclaimer:</strong> This AI analysis is for informational purposes only and should not replace professional medical advice. Always consult a healthcare provider for accurate diagnosis and treatment.
        </p>
      </Card>
    </div>
  );
};

export default WoundAnalysis;
