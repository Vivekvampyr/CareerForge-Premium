import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, FileText, Video, Code2, ArrowRight, CheckCircle2, ChevronRight, Award } from 'lucide-react';
import { Button, Card } from '../components/ui';

export default function Landing() {
  return (
    <div className="flex-1 flex flex-col justify-center relative overflow-hidden -mx-4 md:-mx-8 -my-4 md:-my-8 px-4 md:px-8 bg-grid-pattern pb-12">
      {/* Background Orbs */}
      <div className="absolute top-[10%] left-[5%] w-[350px] h-[350px] rounded-full bg-brand-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute top-[40%] right-[5%] w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-16 flex flex-col items-center text-center max-w-4xl mx-auto">
        {/* Banner Announcement */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 dark:bg-brand-500/20 border border-brand-500/20 dark:border-brand-500/30 text-xs font-bold text-brand-700 dark:text-brand-300 mb-6 animate-pulse-slow">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Career Sandbox for Engineers</span>
        </div>

        {/* Big Catchy Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight font-sans leading-[1.15] text-slate-900 dark:text-white mb-6">
          Forge Your Path to
          <span className="block mt-2 bg-gradient-to-r from-brand-600 via-indigo-500 to-emerald-400 bg-clip-text text-transparent">
            Senior Software Roles
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-xl text-slate-600 dark:text-dark-400 max-w-2xl mb-8 leading-relaxed">
          Craft ATS-proof resumes with real-time feedback, conduct mock voice interviews evaluated by simulated AI models, and practice complex coding problems in an interactive sandbox.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center px-4">
          <Link to="/dashboard">
            <Button size="lg" className="w-full sm:w-auto gap-2 group">
              Get Started for Free
              <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <a href="#features">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Explore Modules
            </Button>
          </a>
        </div>
      </section>

      {/* Features Matrix Grid */}
      <section id="features" className="relative z-10 py-16 border-t border-slate-200/50 dark:border-dark-850/50">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3">
            Three Core Modules. One Workspace.
          </h2>
          <p className="text-slate-600 dark:text-dark-400">
            Everything you need to stand out, practice, and land your target developer position.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Resume Builder */}
          <Card hoverable className="p-6 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-dark-100 mb-2">Resume Builder</h3>
              <p className="text-sm text-slate-600 dark:text-dark-400 mb-6 leading-relaxed">
                Build professional resumes with live toggleable templates. Access immediate structural evaluation scores and AI suggestions to refine your project and experience bullet points.
              </p>
            </div>
            <Link to="/resume-builder" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400 group-hover:underline">
              Start building
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Card>

          {/* Card 2: Mock Interview */}
          <Card hoverable className="p-6 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-dark-100 mb-2">Mock Interview Simulator</h3>
              <p className="text-sm text-slate-600 dark:text-dark-400 mb-6 leading-relaxed">
                Choose from Frontend, Python, or System Design. Turn on your webcam for an immersive simulator, use voice recognition to transcribe answers, and review score breakdown reviews.
              </p>
            </div>
            <Link to="/mock-interview" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400 group-hover:underline">
              Start mock session
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Card>

          {/* Card 3: Code Arena */}
          <Card hoverable className="p-6 flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-dark-100 mb-2">Code Editor Arena</h3>
              <p className="text-sm text-slate-600 dark:text-dark-400 mb-6 leading-relaxed">
                Code sandbox with built-in Monaco Editor. Select algorithmic challenges, run and test code against pre-configured inputs dynamically in the browser console, and request Big-O analysis.
              </p>
            </div>
            <Link to="/code-editor" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline">
              Open editor sandbox
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Card>
        </div>
      </section>

      {/* Trust & Stats Section */}
      <section className="relative z-10 py-12 text-center max-w-3xl mx-auto">
        <div className="flex justify-center mb-4">
          <Award className="w-10 h-10 text-brand-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-widest mb-6">Built for Modern Tech Careers</h3>
        <div className="grid grid-cols-3 gap-6 bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-dark-850 p-6 rounded-2xl shadow-sm">
          <div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">100%</div>
            <div className="text-xs text-slate-500 dark:text-dark-400 mt-1">In-Browser Compilation</div>
          </div>
          <div className="border-x border-slate-200 dark:border-dark-800">
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">Active</div>
            <div className="text-xs text-slate-500 dark:text-dark-400 mt-1">Camera/Mic Testing</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">Realtime</div>
            <div className="text-xs text-slate-500 dark:text-dark-400 mt-1">Autosave & Persistence</div>
          </div>
        </div>
      </section>
    </div>
  );
}
