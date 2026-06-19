import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { generateResumeScoreAndSuggestions } from '../services/ai';
import { Button, Card, Badge } from '../components/ui';
import { FileText, Video, Code2, Sparkles, Award, ArrowUpRight, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function Dashboard() {
  const { resumeData, interviewHistory, codeHistory, settings } = useApp();
  const [resumeScore, setResumeScore] = useState(0);
  const [resumeSuggestions, setResumeSuggestions] = useState([]);
  const [loadingScore, setLoadingScore] = useState(true);

  // Analyze resume structure on load
  useEffect(() => {
    async function calculateScore() {
      try {
        setLoadingScore(true);
        const result = await generateResumeScoreAndSuggestions(resumeData, { mockAiMode: true });
        setResumeScore(result.score);
        setResumeSuggestions(result.suggestions);
      } catch (err) {
        console.error("Failed to fetch resume score: ", err);
      } finally {
        setLoadingScore(false);
      }
    }
    calculateScore();
  }, [resumeData]);

  // Aggregate stats
  const totalInterviews = interviewHistory.length;
  const avgInterviewScore = totalInterviews > 0
    ? (interviewHistory.reduce((sum, item) => sum + (item.overallScore || 0), 0) / totalInterviews).toFixed(1)
    : 'N/A';

  const solvedCodeCount = codeHistory.filter(item => item.status === 'PASS').length;
  const totalCodeAttempts = codeHistory.length;

  // Recent activity log merging all actions
  const activities = [];
  if (totalInterviews > 0) {
    interviewHistory.slice(-2).forEach(item => {
      activities.push({
        type: 'interview',
        text: `Completed ${item.category.toUpperCase()} mock interview (${item.difficulty})`,
        score: `Score: ${item.overallScore}/10`,
        time: item.date || 'Recently',
        timestamp: new Date(item.date).getTime() || 0
      });
    });
  }
  if (totalCodeAttempts > 0) {
    codeHistory.slice(-2).forEach(item => {
      activities.push({
        type: 'code',
        text: `Submitted challenge "${item.problemTitle}" (${item.language})`,
        score: item.status === 'PASS' ? 'Passed' : 'Failed',
        time: item.date || 'Recently',
        timestamp: new Date(item.date).getTime() || 0
      });
    });
  }
  // Sort activities by timestamp desc
  activities.sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header welcome block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-dark-900 dark:to-dark-950 p-6 md:p-8 rounded-2xl border border-slate-200/20 shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[200px] h-[200px] rounded-full bg-brand-500/10 glow-orb" />
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2 text-brand-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            Active Platform Sandbox
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome back, {settings.userName || 'Developer'}!
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            You are currently optimizing profiles for <span className="text-brand-300 font-semibold">{settings.targetJob || 'Software Engineer'}</span>. Practice and perfect your skills today.
          </p>
        </div>
        <Link to="/settings" className="relative z-10 shrink-0">
          <Button variant="secondary" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
            Edit Target Profile
          </Button>
        </Link>
      </div>

      {/* Grid statistics summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* RESUME SCORE METRIC */}
        <Card className="p-6 flex flex-col justify-between h-56">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-xl">
                <FileText className="w-5 h-5" />
              </div>
              <Badge color={resumeScore >= 80 ? 'green' : resumeScore >= 50 ? 'yellow' : 'rose'}>
                ATS Assessment
              </Badge>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-dark-100 flex items-baseline gap-1">
                {loadingScore ? (
                  <span className="text-sm text-slate-400">Evaluating...</span>
                ) : (
                  <>
                    {resumeScore} <span className="text-sm font-normal text-slate-400 dark:text-dark-500">/ 100</span>
                  </>
                )}
              </div>
              <div className="text-xs font-medium text-slate-400 dark:text-dark-500 mt-1">
                Autosaved Resume Draft
              </div>
            </div>
          </div>
          <Link to="/resume-builder" className="w-full">
            <Button className="w-full text-xs py-2 gap-1" variant="outline">
              Optimize Draft
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* INTERVIEW SCORE METRIC */}
        <Card className="p-6 flex flex-col justify-between h-56">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                <Video className="w-5 h-5" />
              </div>
              <Badge color={totalInterviews > 0 ? 'green' : 'slate'}>
                {totalInterviews} Session{totalInterviews !== 1 && 's'}
              </Badge>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-dark-100 flex items-baseline gap-1">
                {avgInterviewScore} <span className="text-sm font-normal text-slate-400 dark:text-dark-500">{totalInterviews > 0 && '/ 10 avg'}</span>
              </div>
              <div className="text-xs font-medium text-slate-400 dark:text-dark-500 mt-1">
                Mock Interview Performance
              </div>
            </div>
          </div>
          <Link to="/mock-interview" className="w-full">
            <Button className="w-full text-xs py-2 gap-1" variant="outline">
              Start Simulation
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* CODE CHALLENGE METRIC */}
        <Card className="p-6 flex flex-col justify-between h-56">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl">
                <Code2 className="w-5 h-5" />
              </div>
              <Badge color={solvedCodeCount > 0 ? 'green' : 'slate'}>
                {solvedCodeCount} Solved
              </Badge>
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-800 dark:text-dark-100 flex items-baseline gap-1">
                {solvedCodeCount} <span className="text-sm font-normal text-slate-400 dark:text-dark-500">challenges passed</span>
              </div>
              <div className="text-xs font-medium text-slate-400 dark:text-dark-500 mt-1">
                Code Arena Solved Submissions
              </div>
            </div>
          </div>
          <Link to="/code-editor" className="w-full">
            <Button className="w-full text-xs py-2 gap-1" variant="outline">
              Open Practice Arena
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>
      </div>

      {/* Main split sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Resume Improvements (2 cols wide on large) */}
        <Card className="p-6 lg:col-span-2 space-y-6">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-brand-500" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-dark-100">
              Resume Suggestions ({resumeSuggestions.length})
            </h2>
          </div>

          {loadingScore ? (
            <div className="flex items-center justify-center py-12 text-sm text-slate-400">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              AI Scanning structure...
            </div>
          ) : resumeSuggestions.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-400 border border-dashed border-slate-200 dark:border-dark-800 rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              All parameters are optimal. Resume draft is in top condition!
            </div>
          ) : (
            <div className="space-y-3">
              {resumeSuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className="flex gap-3 items-start p-4 bg-slate-50 dark:bg-dark-850 rounded-xl border border-slate-200/50 dark:border-dark-800/60"
                >
                  <AlertCircle className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-600 dark:text-dark-300">{suggestion}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right Col: Timeline & Recent Activity */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-500" />
            <h2 className="text-lg font-bold text-slate-800 dark:text-dark-100">Recent Activity</h2>
          </div>

          {activities.length === 0 ? (
            <div className="text-center py-16 text-xs text-slate-400">
              No recent attempts yet. Begin optimization or start challenges!
            </div>
          ) : (
            <div className="space-y-6 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-dark-800">
              {activities.map((act, idx) => (
                <div key={idx} className="flex gap-4 relative">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 border ${
                    act.type === 'interview'
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-800 text-emerald-600'
                      : 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-200 dark:border-indigo-800 text-indigo-600'
                  }`}>
                    {act.type === 'interview' ? <Video className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs font-semibold text-slate-800 dark:text-dark-200 leading-tight">
                      {act.text}
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 dark:text-dark-500">
                      <span>{act.score}</span>
                      <span>&bull;</span>
                      <span>{act.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
