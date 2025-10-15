import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, X, Eye, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const CameraDetection = () => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
      }
    } catch (error) {
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to use this feature.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setResult(null);
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setAnalyzing(true);
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);

      try {
        const { data: { user } } = await supabase.auth.getUser();
        
        // Call AI analysis edge function with image
        const { data, error } = await supabase.functions.invoke('analyze-face', {
          body: { image: imageData }
        });

        if (error) throw error;

        setResult(data);

        // Save to health records if user is logged in
        if (user) {
          await supabase.from('health_records').insert({
            user_id: user.id,
            vital_signs: {},
            symptoms: ['Visual analysis'],
            diagnosis: data,
            images: [imageData],
            is_emergency: data.requiresEmergency || false,
          });
        }

        toast({
          title: "Analysis complete",
          description: "Visual health indicators analyzed successfully.",
        });

      } catch (error: any) {
        console.error('Analysis error:', error);
        toast({
          title: "Analysis failed",
          description: error.message || "Could not analyze image. Please try again.",
          variant: "destructive",
        });
      }
    }

    setAnalyzing(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">Camera-Based Detection</h2>
        <p className="text-muted-foreground">AI-powered visual health analysis</p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          {!isStreaming ? (
            <div className="bg-muted rounded-lg p-12 text-center">
              <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-4">
                Position your face in front of the camera for AI-powered health analysis
              </p>
              <Button onClick={startCamera} className="bg-gradient-to-r from-primary to-secondary">
                <Camera className="w-4 h-4 mr-2" />
                Start Camera
              </Button>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full rounded-lg"
              />
              <canvas ref={canvasRef} className="hidden" />
              <div className="absolute top-4 right-4">
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={stopCamera}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {isStreaming && (
            <div className="flex gap-2">
              <Button
                onClick={captureAndAnalyze}
                disabled={analyzing}
                className="flex-1 bg-gradient-to-r from-primary to-secondary"
              >
                {analyzing ? (
                  <>
                    <Eye className="w-4 h-4 mr-2 animate-pulse" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 mr-2" />
                    Capture & Analyze
                  </>
                )}
              </Button>
            </div>
          )}

          <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-accent mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-accent mb-1">What we analyze:</p>
                <ul className="text-muted-foreground space-y-1">
                  <li>• Eye indicators (redness, yellowing, pupil dilation)</li>
                  <li>• Facial color (pallor, cyanosis)</li>
                  <li>• Signs of fatigue or distress</li>
                  <li>• Skin condition indicators</li>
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
              <h3 className="text-lg font-semibold mb-2">Visual Analysis Results</h3>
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
