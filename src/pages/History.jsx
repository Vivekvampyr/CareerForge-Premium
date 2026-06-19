import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Badge, Modal } from '../components/ui';
import { 
  History as HistoryIcon, FileText, Video, Code2, Trash2, Calendar, Award, 
  ChevronRight, ExternalLink, CheckCircle, ShieldAlert, Sparkles, BookOpen
} from 'lucide-react';

export default function History() {
  const { 
    interviewHistory, setInterviewHistory, 
    codeHistory, setCodeHistory, 
    resumeData, addToast 
  } = useApp();

  // Selected history session for Modal transcript display
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const clearInterviewLogs = () => {
    if (window.confirm("Are you sure you want to clear all mock interview session histories? This action cannot be undone.")) {
      setInterviewHistory([]);
      addToast('Mock interview logs cleared.', 'info');
    }
  };

  const clearCodingLogs = () => {
    if (window.confirm("Are you sure you want to clear all code submission histories? This action cannot be undone.")) {
      setCodeHistory([]);
      addToast('Coding history logs cleared.', 'info');
    }
  };

  const handleOpenTranscript = (session) => {
    setSelectedSession(session);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper header */}
      <div className="border-b border-slate-200 dark:border-dark-850 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-dark-100 flex items-center gap-2">
            <HistoryIcon className="w-6 h-6 text-brand-500" />
            Saved History Logs
          </h1>
          <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">
            Review past mock interview reports, coding sandbox submissions, and active resume drafts.
          </p>
        </div>
      </div>

      {/* Grid: 3 main columns for Resumes, Interviews, and Code Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* COLUMN 1: Saved Resumes */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-dark-800 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-500" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-dark-100">Resume Draft</h2>
            </div>
            <Badge color="green">Active</Badge>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-dark-850 rounded-2xl border border-slate-200/50 dark:border-dark-800/80 space-y-3">
            <div className="font-bold text-sm text-slate-800 dark:text-dark-200">
              {resumeData.personal.fullName || 'Guest Profile'}
            </div>
            <div className="text-xs text-slate-400 leading-relaxed">
              Target role: <span className="font-semibold text-slate-600 dark:text-dark-300">{resumeData.personal.title || 'Software Developer'}</span>
            </div>
            <div className="text-[10px] text-slate-400">
              Experience blocks: {resumeData.experience.length} &bull; Skills grouped: {resumeData.skills.length}
            </div>
          </div>

          <Button variant="outline" className="w-full text-xs py-2 gap-1.5" onClick={() => window.location.href='/resume-builder'}>
            Manage Active Builder
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </Card>

        {/* COLUMN 2: Mock Interview Reports */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-dark-800 pb-3">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-brand-500" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-dark-100">Mock Sessions ({interviewHistory.length})</h2>
            </div>
            {interviewHistory.length > 0 && (
              <button onClick={clearInterviewLogs} className="text-xs text-rose-500 hover:underline flex items-center gap-1">
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          {interviewHistory.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400 italic">
              No interview logs recorded. Start a simulator session to grade answers!
            </div>
          ) : (
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              {interviewHistory.slice().reverse().map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleOpenTranscript(session)}
                  className="p-3 bg-slate-50 dark:bg-dark-850 hover:bg-slate-100 dark:hover:bg-dark-800 border border-slate-200/50 dark:border-dark-800/80 rounded-xl cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-800 dark:text-dark-200 uppercase tracking-tight flex items-center gap-1.5">
                      <span>{session.category}</span>
                      <Badge color="slate" className="text-[8px] py-0 px-1 font-normal">{session.difficulty}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] text-slate-400">
                      <Calendar className="w-2.5 h-2.5" />
                      <span>{session.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded text-[10px] font-bold">
                      <Award className="w-3 h-3" />
                      <span>{session.overallScore}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* COLUMN 3: Coding Submissions */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-dark-800 pb-3">
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-brand-500" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-dark-100">Coding Arena ({codeHistory.length})</h2>
            </div>
            {codeHistory.length > 0 && (
              <button onClick={clearCodingLogs} className="text-xs text-rose-500 hover:underline flex items-center gap-1">
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          {codeHistory.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400 italic">
              No code solutions submitted yet. Open the code arena to test scripts!
            </div>
          ) : (
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              {codeHistory.slice().reverse().map((attempt) => (
                <div
                  key={attempt.id}
                  className="p-3 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800/80 rounded-xl flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-800 dark:text-dark-200">
                      {attempt.problemTitle}
                    </div>
                    <div className="text-[9px] text-slate-400 font-mono flex items-center gap-1">
                      <span>{attempt.language}</span>
                      <span>&bull;</span>
                      <span>{attempt.date}</span>
                    </div>
                  </div>
                  <Badge color={attempt.status === 'PASS' ? 'green' : 'rose'} className="text-[9px] py-0 px-2 font-bold uppercase tracking-wider shrink-0">
                    {attempt.status === 'PASS' ? 'Passed' : 'Failed'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

      </div>

      {/* MODAL: INTERVIEW SESSION SCORECARD TRANSCRIPT REVIEW */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedSession ? `${selectedSession.category.toUpperCase()} Session Scorecard` : ''}
        className="max-w-2xl"
      >
        {selectedSession && (
          <div className="space-y-6">
            {/* Header score */}
            <div className="flex items-center justify-between bg-slate-50 dark:bg-dark-850 p-4 rounded-xl border border-slate-200/50 dark:border-dark-800">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Seniority focus</span>
                <div className="text-sm font-extrabold text-slate-800 dark:text-dark-200 capitalize mt-0.5">
                  {selectedSession.difficulty} Level Core
                </div>
              </div>
              <div className="flex items-center gap-1 text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/15">
                <Award className="w-4.5 h-4.5" />
                <span className="text-sm font-black font-mono">{selectedSession.overallScore}</span>
                <span className="text-xs font-normal">/ 10</span>
              </div>
            </div>

            {/* Transcript listings */}
            <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Question Transcripts & Ratings</span>
              {selectedSession.transcript.map((item, idx) => (
                <div key={idx} className="p-4 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 rounded-2xl space-y-4">
                  
                  {/* Question row */}
                  <div className="flex justify-between items-start gap-4 pb-2 border-b border-slate-100 dark:border-dark-850">
                    <div className="space-y-1">
                      <span className="text-[9px] font-extrabold uppercase text-brand-600">Question {idx + 1}</span>
                      <p className="text-xs font-bold text-slate-800 dark:text-dark-200">{item.questionText}</p>
                    </div>
                    <Badge color="brand" className="text-[10px] shrink-0 font-mono font-bold">
                      {item.score} / 10
                    </Badge>
                  </div>

                  {/* Answer */}
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase">Your Spoken Answer Transcript</span>
                    <p className="text-xs text-slate-600 dark:text-dark-300 bg-slate-50 dark:bg-dark-950 p-3 rounded-lg border border-slate-200/40 leading-relaxed italic">
                      "{item.userAnswer}"
                    </p>
                  </div>

                  {/* Pros & Cons review */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-emerald-600 uppercase flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Done Well
                      </span>
                      <ul className="space-y-0.5">
                        {item.pros.map((p, i) => (
                          <li key={i} className="text-[10px] text-slate-500 dark:text-dark-400">&bull; {p}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-rose-500 uppercase flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Improvement Areas
                      </span>
                      <ul className="space-y-0.5">
                        {item.cons.map((c, i) => (
                          <li key={i} className="text-[10px] text-slate-500 dark:text-dark-400">&bull; {c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Model Answer */}
                  <div className="bg-indigo-500/5 dark:bg-indigo-950/20 border border-indigo-500/10 p-3 rounded-xl">
                    <span className="text-[9px] font-bold text-indigo-700 dark:text-brand-300 uppercase block mb-1">Standard Model Answer</span>
                    <p className="text-[10px] text-slate-500 leading-relaxed italic">
                      "{item.modelAnswer}"
                    </p>
                  </div>

                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-dark-800">
              <Button size="sm" onClick={() => setIsModalOpen(false)}>
                Close Scorecard
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
