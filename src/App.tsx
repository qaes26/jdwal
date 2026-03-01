import React, { useState } from 'react';
import { UploadSchedule } from './components/UploadSchedule';
import { CountdownDashboard } from './components/CountdownDashboard';
import { SettingsModal } from './components/SettingsModal';
import { Schedule } from './types/schedule';
import { useLocalStorage } from './hooks/useLocalStorage';
import { parseScheduleFromPDF, fileToBase64 } from './lib/gemini';
import { Settings, BookOpen, Moon, Sun } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function App() {
  const [schedule, setSchedule] = useLocalStorage<Schedule | null>('data', null);
  const [apiKeys, setApiKeys] = useLocalStorage<string[]>('keys', ['', '', '', '', '']);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useLocalStorage('theme_dark', true); // Default dark mode

  // Apply dark mode to document
  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const base64Data = await fileToBase64(file);
      const parsedSchedule = await parseScheduleFromPDF(base64Data, apiKeys);
      setSchedule(parsedSchedule);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء معالجة الجدول. تأكد من صحة مفاتيح Gemini الخاصة بك.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearSchedule = () => {
    if (window.confirm('هل أنت متأكد من مسح الجدول الحالي؟')) {
      setSchedule(null);
      setError(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300" dir="rtl">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-3xl animate-pulse-slow" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-xl">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">جدولي <span className="text-primary">الذكي</span></h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-accent text-accent-foreground transition-all"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-accent text-accent-foreground transition-all flex items-center gap-2"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-12 flex flex-col justify-center items-center">
        <AnimatePresence mode="wait">
          {!schedule ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full"
            >
              <div className="text-center mb-10 space-y-4">
                <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">
                  تتبع محاضراتك <span className="text-transparent bg-clip-text bg-gradient-to-l from-primary to-primary/60">بذكاء</span>
                </h2>
                <p className="text-lg text-muted-foreground max-w-xl mx-auto">
                  ارفع ملف الـ PDF الخاص بجدولك الجامعي وسيقوم الذكاء الاصطناعي باستخراجه وتحويله إلى لوحة تحكم حية لمتابعة أوقات محاضراتك بدقة.
                </p>
              </div>
              <UploadSchedule
                onFileUpload={handleFileUpload}
                isLoading={isLoading}
                error={error}
              />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full"
            >
              <CountdownDashboard schedule={schedule} onClear={clearSchedule} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 w-full py-4 bg-background/80 backdrop-blur-sm border-t border-border z-20">
        <p className="text-center text-sm font-medium text-muted-foreground tracking-wide">
          إعداد قيس جازي
        </p>
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKeys={apiKeys}
        onSaveKeys={setApiKeys}
      />
    </div>
  );
}

export default App;
