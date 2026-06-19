import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Select, Badge } from '../components/ui';
import { 
  Settings as SettingsIcon, User, Sparkles, Key, Eye, EyeOff, ShieldAlert, 
  RotateCcw, Save, Moon, Sun
} from 'lucide-react';

export default function Settings() {
  const { settings, setSettings, setResumeData, setInterviewHistory, setCodeHistory, addToast } = useApp();

  // Local state for settings form
  const [userName, setUserName] = useState(settings.userName || '');
  const [targetJob, setTargetJob] = useState(settings.targetJob || '');
  const [theme, setTheme] = useState(settings.theme || 'dark');
  const [mockAiMode, setMockAiMode] = useState(settings.mockAiMode !== false);
  const [geminiApiKey, setGeminiApiKey] = useState(settings.geminiApiKey || '');
  const [openaiApiKey, setOpenaiApiKey] = useState(settings.openaiApiKey || '');

  // API keys visible toggles
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettings({
      userName,
      targetJob,
      theme,
      mockAiMode,
      geminiApiKey,
      openaiApiKey,
    });
    addToast('Configuration settings updated!', 'success');
  };

  const handleResetSandbox = () => {
    if (window.confirm("WARNING: This will completely reset all sandbox data including saved resumes, interview sessions history, solved code achievements, and profile settings to factory defaults. Proceed?")) {
      // Clear localStorage
      window.localStorage.removeItem('cf_resume_data');
      window.localStorage.removeItem('cf_interview_history');
      window.localStorage.removeItem('cf_code_history');
      window.localStorage.removeItem('cf_settings');
      
      // Reload page to reset states
      addToast('Sandbox profile reset. Reloading environment...', 'info');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      {/* Upper header */}
      <div className="border-b border-slate-200 dark:border-dark-850 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-dark-100 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-brand-500" />
          Settings Panel
        </h1>
        <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">
          Adjust profile details, configure AI engine behavior (mock/live), or restore workspace credentials.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* SECTION 1: Personal User Profile */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-800 dark:text-dark-100 flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-2">
            <User className="w-4.5 h-4.5 text-brand-500" />
            Developer Profile Setup
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Developer Profile Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Jane Doe"
            />
            <Input
              label="Target Role Title"
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              placeholder="e.g. Senior Backend Engineer"
            />
          </div>
        </Card>

        {/* SECTION 2: Layout & Aesthetics */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-800 dark:text-dark-100 flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-2">
            {theme === 'dark' ? <Moon className="w-4.5 h-4.5 text-brand-500" /> : <Sun className="w-4.5 h-4.5 text-brand-500" />}
            Aesthetics Theme Configuration
          </h2>

          <Select
            label="System Dark Mode"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            options={[
              { value: 'dark', label: 'Dark Mode (Deep Space / Charcoal Slate)' },
              { value: 'light', label: 'Light Mode (Modern Soft / Light Slate)' }
            ]}
          />
        </Card>

        {/* SECTION 3: AI Engine Mode Selector */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-800 dark:text-dark-100 flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-2">
            <Sparkles className="w-4.5 h-4.5 text-brand-500" />
            AI Execution Architecture
          </h2>

          <div className="space-y-4">
            <Select
              label="Process Engine Mode"
              value={mockAiMode ? 'mock' : 'live'}
              onChange={(e) => setMockAiMode(e.target.value === 'mock')}
              options={[
                { value: 'mock', label: 'Simulated AI Mode (Immediate response, offline friendly)' },
                { value: 'live', label: 'Live AI API Mode (Sends prompt requests to OpenAI or Gemini)' }
              ]}
            />

            {!mockAiMode && (
              <div className="bg-amber-500/10 dark:bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl flex items-start gap-3 text-xs text-amber-800 dark:text-amber-300">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Important Notice:</span> When using Live AI Mode, CareerForge routes prompts directly to OpenAI or Google API servers. Ensure you populate valid keys below. If keys are missing, queries will throw errors.
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* SECTION 4: Live API Keys (Rendered always but only prioritized if mockAiMode === false) */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-800 dark:text-dark-100 flex items-center gap-2 border-b border-slate-100 dark:border-dark-800 pb-2">
            <Key className="w-4.5 h-4.5 text-brand-500" />
            API Key Vault
          </h2>

          <div className="space-y-4">
            {/* Google Gemini Key */}
            <div className="relative">
              <Input
                label="Google Gemini API Key"
                type={showGeminiKey ? 'text' : 'password'}
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder="AIzaSy..."
              />
              <button
                type="button"
                onClick={() => setShowGeminiKey(!showGeminiKey)}
                className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
              >
                {showGeminiKey ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>

            {/* OpenAI Key */}
            <div className="relative">
              <Input
                label="OpenAI API Key"
                type={showOpenaiKey ? 'text' : 'password'}
                value={openaiApiKey}
                onChange={(e) => setOpenaiApiKey(e.target.value)}
                placeholder="sk-..."
              />
              <button
                type="button"
                onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                className="absolute right-3 top-9 text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
              >
                {showOpenaiKey ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>
        </Card>

        {/* Submit Actions */}
        <div className="flex gap-4">
          <Button type="submit" className="flex-1 gap-1.5 shadow-lg shadow-brand-500/15 py-3">
            <Save className="w-4.5 h-4.5" />
            Save Profile Configuration
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleResetSandbox}
            className="border-rose-500/20 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 gap-1.5"
          >
            <RotateCcw className="w-4.5 h-4.5" />
            Reset Sandbox
          </Button>
        </div>

      </form>
    </div>
  );
}
