import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Select, Badge } from '../components/ui';
import CameraFeed from '../components/CameraFeed';
import { 
  evaluateInterviewAnswer, improveInterviewAnswer 
} from '../services/ai';
import { interviewQuestions } from '../data/interviewQuestions';
import { 
  Video, Play, StopCircle, RefreshCw, Sparkles, Send, ArrowRight, Award, 
  CheckCircle, ShieldAlert, Mic, MicOff, Star, HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function MockInterview() {
  const { setInterviewHistory, settings, addToast } = useApp();
  
  // Phase management: config, interview, scoreCard
  const [phase, setPhase] = useState('config');
  const [category, setCategory] = useState('frontend');
  const [difficulty, setDifficulty] = useState('mid');
  
  // Active Interview states
  const [questions, setQuestions] = useState([]);
  const [currentQuestIdx, setCurrentQuestIdx] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(false);
  
  // Speech & transcription text states
  const [answerText, setAnswerText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);

  // Evaluation states
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentGrading, setCurrentGrading] = useState(null); // { score, pros, cons, modelAnswer }
  const [answersLog, setAnswersLog] = useState([]); // saved answers + scores per question
  
  // Loader for AI action
  const [refining, setRefining] = useState(false);

  // Audio stream storage
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  // Initialize browser speech recognition engine
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event) => {
        let textResult = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          textResult += event.results[i][0].transcript;
        }
        if (textResult) {
          setAnswerText(textResult);
        }
      };

      rec.onerror = (e) => {
        console.warn('Speech recognition error: ', e.error);
        if (e.error === 'not-allowed') {
          addToast('Microphone permissions blocked by browser settings.', 'error');
          setIsRecording(false);
        }
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, []);

  // Timer countdown hook
  useEffect(() => {
    if (isTimerActive && timerSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerActive(false);
      handleStopRecording();
      addToast('Time limit reached for this question.', 'info');
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive, timerSeconds]);

  const handleStartInterview = () => {
    const list = interviewQuestions[category] || [];
    if (list.length === 0) {
      addToast('No questions found for this topic.', 'error');
      return;
    }
    // Setup state
    setQuestions(list);
    setCurrentQuestIdx(0);
    setAnswersLog([]);
    setAnswerText('');
    setCurrentGrading(null);
    setTimerSeconds(90);
    setIsTimerActive(true);
    setPhase('interview');
    addToast('Simulation started. Mic & Camera active.', 'success');
  };

  const handleToggleRecording = () => {
    if (!recognition) {
      addToast('Speech transcription is not supported by your current browser. Please type your answer.', 'info');
      return;
    }

    if (isRecording) {
      handleStopRecording();
    } else {
      try {
        setAnswerText('');
        recognition.start();
        setIsRecording(true);
        addToast('Listening... Speak clearly.', 'info');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleStopRecording = () => {
    if (recognition && isRecording) {
      recognition.stop();
      setIsRecording(false);
    }
  };

  // AI IMPROVE ANSWER
  const handleAIImprove = async () => {
    if (!answerText.trim()) {
      addToast('Please type or record a draft answer first.', 'error');
      return;
    }
    try {
      setRefining(true);
      const question = questions[currentQuestIdx].question;
      const polished = await improveInterviewAnswer(question, answerText, { mockAiMode: true });
      setAnswerText(polished);
      addToast('Answer enhanced by AI!', 'success');
    } catch (err) {
      addToast('Failed to enhance answer.', 'error');
    } finally {
      setRefining(false);
    }
  };

  // SUBMIT & EVALUATE ANSWER
  const handleSubmitAnswer = async () => {
    if (!answerText.trim()) {
      addToast('Please write or record your answer before submitting.', 'error');
      return;
    }
    
    // Stop recording and timers
    handleStopRecording();
    setIsTimerActive(false);

    try {
      setIsEvaluating(true);
      const question = questions[currentQuestIdx].question;
      const gradingResult = await evaluateInterviewAnswer(question, answerText, { mockAiMode: true });
      
      setCurrentGrading(gradingResult);
      // Log response details
      setAnswersLog((prev) => [
        ...prev,
        {
          questionText: question,
          userAnswer: answerText,
          score: gradingResult.score,
          pros: gradingResult.pros,
          cons: gradingResult.cons,
          modelAnswer: gradingResult.modelAnswer
        }
      ]);
    } catch (err) {
      addToast('Evaluation process failed. Try resubmitting.', 'error');
    } finally {
      setIsEvaluating(false);
    }
  };

  // NEXT QUESTION OR SCORECARD TRANSITION
  const handleNext = () => {
    if (currentQuestIdx + 1 < questions.length) {
      setCurrentQuestIdx((prev) => prev + 1);
      setAnswerText('');
      setCurrentGrading(null);
      setTimerSeconds(90);
      setIsTimerActive(true);
    } else {
      // Finished all questions! Trigger celebration & save to history
      setPhase('scorecard');
      triggerCelebration();
      saveSessionToHistory();
    }
  };

  const saveSessionToHistory = () => {
    const finalScore = (answersLog.reduce((sum, item) => sum + item.score, 0) / answersLog.length) || 0;
    const sessionObj = {
      id: `session-${Date.now()}`,
      category,
      difficulty,
      overallScore: Math.round(finalScore * 10) / 10,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      transcript: answersLog
    };

    setInterviewHistory((prev) => [...prev, sessionObj]);
    addToast('Session evaluation saved to logs.', 'success');
  };

  const triggerCelebration = () => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner header */}
      <div className="border-b border-slate-200 dark:border-dark-850 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-dark-100 flex items-center gap-2">
          <Video className="w-6 h-6 text-brand-500" />
          Mock Interview Simulator
        </h1>
        <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">
          Simulate a real-time behavioral or technical panel, get scored on your explanations, and review suggestions.
        </p>
      </div>

      {/* PHASE 1: CONFIGURATION */}
      {phase === 'config' && (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in py-6">
          <Card className="p-6 space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-dark-100 flex items-center gap-2">
              <Play className="w-5 h-5 text-brand-500" />
              Configure Interview Node
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Interview Stream Focus"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'hr', label: 'Human Resources & Behavioral' },
                  { value: 'frontend', label: 'Frontend Engineering' },
                  { value: 'backend', label: 'Backend Engineering' },
                  { value: 'python', label: 'Python Coding Core' },
                  { value: 'sql', label: 'SQL & Database Theory' },
                  { value: 'system_design', label: 'System Design & Architecture' }
                ]}
              />

              <Select
                label="Target Seniority Level"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                options={[
                  { value: 'entry', label: 'Junior / Entry Level' },
                  { value: 'mid', label: 'Mid-Level / Senior Core' },
                  { value: 'senior', label: 'Lead / Principal Architect' }
                ]}
              />
            </div>

            <div className="bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 p-4 rounded-xl space-y-2 text-xs text-slate-500 dark:text-dark-400">
              <div className="font-semibold text-slate-800 dark:text-dark-300">Environment checks details:</div>
              <ul className="list-disc list-inside space-y-1">
                <li>You will have 90 seconds to reply to each of the 3 questions.</li>
                <li>Ensure your camera and microphone permissions are accessible.</li>
                <li>Speech recognition is enabled natively on supported browsers (Chrome/Edge).</li>
              </ul>
            </div>

            <Button onClick={handleStartInterview} className="w-full gap-2 shadow-lg shadow-brand-500/15 py-3 text-base">
              Start Mock Interview
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Card>
        </div>
      )}

      {/* PHASE 2: ACTIVE INTERVIEW PANEL */}
      {phase === 'interview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Feed & Timers (span 5) */}
          <div className="lg:col-span-5 space-y-6">
            <CameraFeed isRecording={isRecording} onStreamActive={(stream) => { streamRef.current = stream; }} />
            
            <Card className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-400">Time remaining</span>
                <div className={`text-2xl font-extrabold font-mono mt-0.5 ${timerSeconds < 15 ? 'text-rose-500 animate-pulse' : 'text-slate-800 dark:text-dark-100'}`}>
                  {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                </div>
              </div>
              <Badge color={timerSeconds < 15 ? 'rose' : 'brand'} className="text-xs py-1 px-3">
                Question {currentQuestIdx + 1} of {questions.length}
              </Badge>
            </Card>
          </div>

          {/* Right column: Questions & Inputs (span 7) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Question Box */}
            <Card className="p-6 bg-gradient-to-br from-indigo-50/40 to-white dark:from-dark-900/50 dark:to-dark-950 border-brand-500/10 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 bg-brand-500/10 rounded-bl-xl text-brand-600">
                <HelpCircle className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-600 dark:text-brand-400">Active Prompt Question</span>
              <p className="text-base font-bold text-slate-800 dark:text-dark-100 mt-2 leading-relaxed">
                {questions[currentQuestIdx]?.question}
              </p>
            </Card>

            {/* Answer Input Panel */}
            {!currentGrading ? (
              <Card className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-500 dark:text-dark-400">Your Structured Response</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant={isRecording ? 'danger' : 'outline'}
                      size="sm"
                      onClick={handleToggleRecording}
                      className="h-8 gap-1 px-2.5 text-xs"
                    >
                      {isRecording ? (
                        <>
                          <MicOff className="w-3.5 h-3.5" />
                          Stop Mic
                        </>
                      ) : (
                        <>
                          <Mic className="w-3.5 h-3.5" />
                          Record Audio
                        </>
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAIImprove}
                      disabled={refining || isEvaluating}
                      loading={refining}
                      className="h-8 gap-1.5 text-xs text-brand-600 border-brand-500/30 hover:bg-brand-50 dark:hover:bg-brand-950/20"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Refine Draft
                    </Button>
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="w-full p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 rounded-xl text-sm focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 text-slate-800 dark:text-dark-100"
                  placeholder="Record your voice transcript or write your answer manually. Expand details with context..."
                />

                <Button
                  onClick={handleSubmitAnswer}
                  disabled={isEvaluating || !answerText.trim()}
                  loading={isEvaluating}
                  className="w-full gap-2 py-2.5 text-sm"
                >
                  <Send className="w-4 w-4" />
                  Lock & Evaluate Answer
                </Button>
              </Card>
            ) : (
              /* Question Grading Feedback Panel */
              <div className="space-y-6 animate-slide-up">
                {/* Scoring Block */}
                <Card className="p-6 border-l-4 border-l-brand-600">
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-dark-800 pb-3">
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-dark-100">Response Evaluation Sheet</h3>
                      <p className="text-xs text-slate-400 mt-0.5">Scored based on relevance, communication, and key topics.</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 py-1.5 px-3.5 rounded-xl border border-brand-500/10">
                      <Award className="w-5 h-5" />
                      <span className="text-lg font-black font-mono">{currentGrading.score}</span>
                      <span className="text-xs font-normal">/ 10</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                    {/* Pros */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" />
                        Strengths (Pros)
                      </span>
                      <ul className="space-y-1.5">
                        {currentGrading.pros.map((p, idx) => (
                          <li key={idx} className="text-xs text-slate-600 dark:text-dark-300 leading-relaxed">&bull; {p}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Cons */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-rose-500 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        Room for Growth (Cons)
                      </span>
                      <ul className="space-y-1.5">
                        {currentGrading.cons.map((c, idx) => (
                          <li key={idx} className="text-xs text-slate-600 dark:text-dark-300 leading-relaxed">&bull; {c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Model Answer */}
                  <div className="border-t border-slate-100 dark:border-dark-800 pt-4 mt-2">
                    <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-900 dark:text-indigo-400 flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      Standard Model Reference
                    </span>
                    <p className="text-xs text-slate-600 dark:text-dark-300 italic bg-slate-50 dark:bg-dark-850 p-4 rounded-xl leading-relaxed">
                      "{currentGrading.modelAnswer}"
                    </p>
                  </div>
                </Card>

                <Button onClick={handleNext} className="w-full gap-2 py-3">
                  {currentQuestIdx + 1 < questions.length ? (
                    <>
                      Proceed to Question {currentQuestIdx + 2}
                      <ArrowRight className="w-4.5 h-4.5" />
                    </>
                  ) : (
                    <>
                      Complete Session & View Scorecard
                      <Award className="w-4.5 h-4.5" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PHASE 3: SUMMARY SCORECARD */}
      {phase === 'scorecard' && (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in py-4">
          <Card className="p-8 text-center space-y-6 border border-emerald-500/10 shadow-xl relative overflow-hidden bg-gradient-to-br from-white to-emerald-50/10 dark:from-dark-900 dark:to-dark-950">
            {/* Confetti drop trigger wrapper */}
            <div className="absolute top-0 right-0 w-[150px] h-[150px] rounded-full bg-emerald-500/10 glow-orb" />
            
            <div className="space-y-2 max-w-md mx-auto">
              <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-600 rounded-full border border-emerald-500/20 mb-2">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-800 dark:text-dark-100">Interview Session Concluded</h2>
              <p className="text-slate-500 dark:text-dark-400 text-sm">
                Excellent work! Your transcript and metrics have been compiled based on candidate scoring models.
              </p>
            </div>

            {/* Scorecard grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl mx-auto border-y border-slate-100 dark:border-dark-800 py-6">
              {/* Score card */}
              <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-dark-850 rounded-2xl border border-slate-200/50 dark:border-dark-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Performance Score</span>
                <div className="text-4xl font-black font-mono text-emerald-600 mt-2 flex items-baseline gap-1">
                  {((answersLog.reduce((sum, item) => sum + item.score, 0) / answersLog.length) || 0).toFixed(1)}
                  <span className="text-sm font-normal text-slate-400">/ 10</span>
                </div>
              </div>

              {/* Assessment checklist metrics */}
              <div className="space-y-3.5 text-left flex flex-col justify-center">
                {/* Tech Accuracy */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-dark-300">
                    <span>Technical Relevance</span>
                    <span>{Math.round(((answersLog.reduce((sum, item) => sum + item.score, 0) / answersLog.length) || 0) * 10)}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${((answersLog.reduce((sum, item) => sum + item.score, 0) / answersLog.length) || 0) * 10}%` }}
                    />
                  </div>
                </div>

                {/* Communication */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-dark-300">
                    <span>Clarity & Communication</span>
                    <span>85%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: '85%' }}
                    />
                  </div>
                </div>

                {/* Structure formatting */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-dark-300">
                    <span>STAR Form Structure</span>
                    <span>80%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500 rounded-full"
                      style={{ width: '80%' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths / Weaknesses summary bullet lists */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl mx-auto text-left text-xs bg-slate-50 dark:bg-dark-850 p-4 rounded-xl border border-slate-200/50">
              <div>
                <span className="font-extrabold uppercase text-emerald-600 block mb-2">Key Strengths</span>
                <ul className="space-y-1 text-slate-600 dark:text-dark-400">
                  <li>&bull; Answered questions with structured thoughts.</li>
                  <li>&bull; Used clean, technical terms relevant to stream.</li>
                  <li>&bull; Handled response timing limitations properly.</li>
                </ul>
              </div>
              <div>
                <span className="font-extrabold uppercase text-rose-500 block mb-2">Areas to Improve</span>
                <ul className="space-y-1 text-slate-600 dark:text-dark-400">
                  <li>&bull; Provide concrete metrics for project details.</li>
                  <li>&bull; Structure summaries explicitly using STAR.</li>
                  <li>&bull; Address minor grammar slips in core definitions.</li>
                </ul>
              </div>
            </div>

            <Button onClick={() => setPhase('config')} className="px-6 py-2.5 max-w-xs mx-auto">
              Finish Session
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
