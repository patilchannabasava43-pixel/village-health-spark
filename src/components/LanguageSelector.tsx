import { useLanguage, LANGUAGES, LanguageCode } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Volume2, Check, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

const LanguageSelector = () => {
  const { language, setLanguage, t, speakText, setIsLanguageSelected } = useLanguage();

  const handleLanguageSelect = (langCode: LanguageCode) => {
    setLanguage(langCode);
    const lang = LANGUAGES.find(l => l.code === langCode);
    if (lang) {
      speakText(`${lang.nativeName} selected`);
    }
  };

  const handleContinue = () => {
    setIsLanguageSelected(true);
    speakText(t('continue'));
  };

  const handleVoiceGuidance = () => {
    speakText(t('selectLanguage') + '. ' + t('tapToSelect'));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex flex-col items-center justify-center p-4">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
          <Globe className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">{t('selectLanguage')}</h1>
        <p className="text-muted-foreground text-lg">{t('tapToSelect')}</p>
        
        {/* Voice Guidance Button */}
        <Button
          variant="outline"
          size="lg"
          onClick={handleVoiceGuidance}
          className="mt-4 gap-2"
        >
          <Volume2 className="w-5 h-5" />
          {t('voiceGuidance')}
        </Button>
      </motion.div>

      {/* Language Grid */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl w-full mb-8"
      >
        {LANGUAGES.map((lang, index) => (
          <motion.button
            key={lang.code}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => handleLanguageSelect(lang.code)}
            className={`relative p-6 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center min-h-[120px] ${
              language === lang.code
                ? 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
                : 'border-border bg-card hover:border-primary/50 hover:bg-primary/5'
            }`}
          >
            {language === lang.code && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
              >
                <Check className="w-4 h-4 text-white" />
              </motion.div>
            )}
            <span className="text-3xl mb-2">{lang.flag}</span>
            <span className="text-xl font-bold text-foreground">{lang.nativeName}</span>
            <span className="text-sm text-muted-foreground">{lang.name}</span>
          </motion.button>
        ))}
      </motion.div>

      {/* Continue Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          size="lg"
          onClick={handleContinue}
          className="px-12 py-6 text-xl rounded-full shadow-lg"
        >
          {t('continue')}
        </Button>
      </motion.div>

      {/* Offline Support Notice */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="mt-6 text-sm text-muted-foreground text-center"
      >
        ✓ Offline language packs supported
      </motion.p>
    </div>
  );
};

export default LanguageSelector;
