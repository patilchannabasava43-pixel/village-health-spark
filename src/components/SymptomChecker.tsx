import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Brain, Send, AlertCircle, CheckCircle, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const languageOptions = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'bn', name: 'বাংলা', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
    { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
    { code: 'or', name: 'ଓଡ଼ିଆ', flag: '🇮🇳' },
    { code: 'as', name: 'অসমীয়া', flag: '🇮🇳' },
    { code: 'ur', name: 'اردو', flag: '🇮🇳' },
    { code: 'sa', name: 'संस्कृत', flag: '🇮🇳' },
    { code: 'ks', name: 'कॉशुर', flag: '🇮🇳' },
    { code: 'sd', name: 'سنڌي', flag: '🇮🇳' },
  ];
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      
      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSymptoms(prev => prev ? `${prev}, ${transcript}` : transcript);
        setIsListening(false);
      };

      recognitionInstance.onerror = () => {
        setIsListening(false);
        toast({
          title: "Voice input error",
          description: "Could not capture voice. Please try again.",
          variant: "destructive",
        });
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }

    // Check for speech synthesis support
    if (!('speechSynthesis' in window)) {
      console.warn('Speech synthesis not supported');
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognition) {
      toast({
        title: "Not supported",
        description: "Voice input is not supported in your browser.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.lang = selectedLanguage === 'en' ? 'en-US' : selectedLanguage === 'hi' ? 'hi-IN' : 'en-US';
      recognition.start();
      setIsListening(true);
    }
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = selectedLanguage === 'hi' ? 'hi-IN' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleAnalyze = async () => {
    if (!symptoms.trim()) {
      toast({
        title: "No symptoms",
        description: "Please enter or speak your symptoms first.",
        variant: "destructive",
      });
      return;
    }

    setAnalyzing(true);
    setResult(null);

    try {
      // Split symptoms into array
      const symptomsList = symptoms.split(',').map(s => s.trim()).filter(Boolean);

      // Get user profile for context
      const { data: { user } } = await supabase.auth.getUser();
      let patientAge = null;
      let chronicConditions = [];

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('age, chronic_conditions')
          .eq('user_id', user.id)
          .single();
        
        if (profile) {
          patientAge = profile.age;
          chronicConditions = profile.chronic_conditions || [];
        }
      }

      // Call AI analysis edge function
      const { data, error } = await supabase.functions.invoke('analyze-symptoms', {
        body: {
          symptoms: symptomsList,
          language: selectedLanguage,
          patientAge,
          chronicConditions,
        }
      });

      if (error) throw error;

      setResult(data);

      // Speak the first recommendation
      if (data.recommendations && data.recommendations.length > 0) {
        const spokenText = selectedLanguage === 'hi' 
          ? `विश्लेषण पूर्ण। ${data.recommendations[0]}`
          : `Analysis complete. ${data.recommendations[0]}`;
        speakText(spokenText);
      }

      // Save to health records if user is logged in
      if (user) {
        await supabase.from('health_records').insert({
          user_id: user.id,
          vital_signs: {},
          symptoms: symptomsList,
          diagnosis: data,
          is_emergency: data.requiresEmergency || data.severity === 'emergency',
        });
      }

      // Store in localStorage for offline access
      const offlineRecords = JSON.parse(localStorage.getItem('offline_health_records') || '[]');
      offlineRecords.push({
        timestamp: new Date().toISOString(),
        symptoms: symptomsList,
        diagnosis: data,
      });
      localStorage.setItem('offline_health_records', JSON.stringify(offlineRecords.slice(-50)));

    } catch (error: any) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis failed",
        description: error.message || "Could not analyze symptoms. Please try again.",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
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
            <label className="text-sm font-medium mb-2 block">Language / भाषा</label>
            <div className="flex gap-2">
              <Button
                variant={selectedLanguage === 'en' ? 'default' : 'outline'}
                onClick={() => setSelectedLanguage('en')}
                size="sm"
              >
                English
              </Button>
              <Button
                variant={selectedLanguage === 'hi' ? 'default' : 'outline'}
                onClick={() => setSelectedLanguage('hi')}
                size="sm"
              >
                हिन्दी
              </Button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">What are you experiencing?</label>
            <div className="flex gap-2">
              <Input
                placeholder={selectedLanguage === 'hi' ? "उदा., बुखार, सिरदर्द, खांसी..." : "e.g., fever, headache, cough..."}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={toggleVoiceInput}
                variant={isListening ? "destructive" : "outline"}
                size="icon"
                title="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button 
                onClick={isSpeaking ? stopSpeaking : () => {}}
                variant={isSpeaking ? "destructive" : "outline"}
                size="icon"
                title="Voice output"
                disabled={!result}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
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
                    {selectedLanguage === 'hi' ? 'विश्लेषण' : 'Analyze'}
                  </>
                )}
              </Button>
            </div>
            {isListening && (
              <p className="text-sm text-primary mt-2 animate-pulse">
                {selectedLanguage === 'hi' ? '🎤 सुन रहा है...' : '🎤 Listening...'}
              </p>
            )}
          </div>

          {/* Common Symptoms Quick Select */}
          <div>
            <p className="text-sm font-medium mb-2">
              {selectedLanguage === 'hi' ? 'सामान्य लक्षण:' : 'Common Symptoms:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {(selectedLanguage === 'hi' 
                ? ["बुखार", "सिरदर्द", "खांसी", "गले में खराश", "थकान", "मतली"]
                : ["Fever", "Headache", "Cough", "Sore Throat", "Fatigue", "Nausea"]
              ).map((symptom) => (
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
              <strong className="text-accent">
                {selectedLanguage === 'hi' ? 'नोट:' : 'Note:'}
              </strong>{' '}
              {selectedLanguage === 'hi' 
                ? 'यह AI-आधारित विश्लेषण है और पेशेवर चिकित्सा सलाह का विकल्प नहीं है। यदि लक्षण बने रहते हैं या बिगड़ते हैं, तो कृपया स्वास्थ्य पेशेवर से परामर्श लें।'
                : 'This is an AI-powered analysis and should not replace professional medical advice. If symptoms persist or worsen, please consult a healthcare professional.'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default SymptomChecker;
