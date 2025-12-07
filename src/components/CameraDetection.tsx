import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, X, Eye, AlertCircle, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

const CameraDetection = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: t('invalidFile') || "Invalid file type",
          description: t('pleaseUploadImage') || "Please upload an image file.",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setAnalyzing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke('analyze-face', {
        body: { image: selectedImage }
      });

      if (error) throw error;

      setResult(data);

      if (user) {
        await supabase.from('health_records').insert({
          user_id: user.id,
          vital_signs: {},
          symptoms: ['Visual analysis'],
          diagnosis: data,
          images: [selectedImage],
          is_emergency: data.requiresEmergency || false,
        });
      }

      toast({
        title: t('analysisComplete') || "Analysis complete",
        description: t('visualAnalysisSuccess') || "Visual health indicators analyzed successfully.",
      });

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        title: t('analysisFailed') || "Analysis failed",
        description: error.message || "Could not analyze image. Please try again.",
        variant: "destructive",
      });
    }

    setAnalyzing(false);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">{t('faceScan') || "Face Scan"}</h2>
        <p className="text-muted-foreground">{t('aiVisualAnalysis') || "AI-powered visual health analysis"}</p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          {!selectedImage ? (
            <div 
              className="bg-muted rounded-lg p-12 text-center border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImageIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                {t('uploadFaceImage') || "Upload a clear face image for AI-powered health analysis"}
              </p>
              <Button className="bg-gradient-to-r from-primary to-secondary">
                <Upload className="w-4 h-4 mr-2" />
                {t('uploadImage') || "Upload Image"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative">
              <img
                src={selectedImage}
                alt="Uploaded face"
                className="w-full max-h-96 object-contain rounded-lg bg-muted"
              />
              <div className="absolute top-4 right-4">
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={clearImage}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {selectedImage && (
            <div className="flex gap-2">
              <Button
                onClick={analyzeImage}
                disabled={analyzing}
                className="flex-1 bg-gradient-to-r from-primary to-secondary"
              >
                {analyzing ? (
                  <>
                    <Eye className="w-4 h-4 mr-2 animate-pulse" />
                    {t('analyzing') || "Analyzing..."}
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    {t('analyzeImage') || "Analyze Image"}
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                {t('changeImage') || "Change"}
              </Button>
            </div>
          )}

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-accent mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-accent mb-1">{t('whatWeAnalyze') || "What we analyze:"}</p>
                <ul className="text-muted-foreground space-y-1">
                  <li>• {t('eyeIndicators') || "Eye indicators (redness, yellowing, pupil dilation)"}</li>
                  <li>• {t('facialColor') || "Facial color (pallor, cyanosis)"}</li>
                  <li>• {t('fatigueDistress') || "Signs of fatigue or distress"}</li>
                  <li>• {t('skinCondition') || "Skin condition indicators"}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {result && (
        <Card className="p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary text-white">
              <Eye className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-2">{t('visualAnalysisResults') || "Visual Analysis Results"}</h3>
              <div className="space-y-2">
                {result.indicators?.map((indicator: any, index: number) => (
                  <div key={index} className="p-3 bg-muted rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{indicator.name}</span>
                      <span className={`text-sm px-2 py-1 rounded ${
                        indicator.status === 'normal' ? 'bg-secondary/10 text-secondary' : 'bg-accent/10 text-accent'
                      }`}>
                        {indicator.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{indicator.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CameraDetection;
