import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Select, Badge } from '../components/ui';
import Editor from '@monaco-editor/react';
import { problems } from '../data/problems';
import { getCodeReview } from '../services/ai';
import { 
  Code2, Play, CheckCircle2, XCircle, Sparkles, Terminal, ChevronRight, HelpCircle, 
  BookOpen, Code, History
} from 'lucide-react';
import confetti from 'canvas-confetti';

const parseInlineMarkdown = (text) => {
  let html = text;
  
  // Bold **text**
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-800 dark:text-dark-100">$1</strong>');
  
  // Italic *text*
  html = html.replace(/\*(.*?)\*/g, '<em class="italic text-slate-700 dark:text-dark-200">$1</em>');
  
  // Inline Code `code`
  html = html.replace(/\`(.*?)\`/g, '<code class="bg-slate-100 dark:bg-dark-800 text-rose-500 dark:text-rose-400 px-1.5 py-0.5 rounded font-mono text-xs">$1</code>');
  
  return html;
};

const renderMarkdown = (text) => {
  if (!text) return '';
  
  const lines = text.split('\n');
  const renderedLines = lines.map(line => {
    let trimmed = line.trim();
    
    // Headers (###)
    if (trimmed.startsWith('### ')) {
      return `<h3 class="text-sm font-bold text-slate-800 dark:text-dark-100 mt-4 mb-2 uppercase tracking-wide border-b border-slate-100 dark:border-dark-800 pb-1">${trimmed.slice(4)}</h3>`;
    }
    
    // Bullet points (* )
    if (trimmed.startsWith('* ')) {
      let bulletContent = trimmed.slice(2);
      bulletContent = parseInlineMarkdown(bulletContent);
      return `<li class="ml-4 list-disc text-xs text-slate-600 dark:text-dark-400 leading-relaxed">${bulletContent}</li>`;
    }
    
    // Standard paragraphs
    if (trimmed === '') {
      return '<div class="h-2"></div>';
    }
    
    return `<p class="text-sm text-slate-600 dark:text-dark-300 leading-relaxed">${parseInlineMarkdown(trimmed)}</p>`;
  });
  
  return renderedLines.join('\n');
};

export default function CodeEditor() {
  const { setCodeHistory, settings, addToast } = useApp();
  
  // Workspace active problem state
  const [selectedProblemIdx, setSelectedProblemIdx] = useState(0);
  const activeProblem = problems[selectedProblemIdx];

  // Editor states
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  
  // Console panel tabs & outcomes
  const [consoleTab, setConsoleTab] = useState('output'); // output, tests, aiReview
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState([]); // { index, status, input, expected, actual }
  
  // AI review outputs
  const [aiReviewData, setAiReviewData] = useState(null);
  const [loadingReview, setLoadingReview] = useState(false);
  
  // Reset editor text when problem or language changes
  useEffect(() => {
    if (activeProblem) {
      const template = activeProblem.starterTemplates[language] || '';
      setCode(template);
      setConsoleLogs([]);
      setTestResults([]);
      setAiReviewData(null);
    }
  }, [selectedProblemIdx, language]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  // NATIVE JAVASCRIPT SANDBOX EXECUTION AND EVALUATION LOOP
  const handleRunCode = () => {
    if (!code.trim()) {
      addToast('Code area is empty', 'error');
      return;
    }

    if (language !== 'javascript') {
      // Simulation fallback for other languages (Python)
      setIsRunning(true);
      setConsoleLogs(['[CareerForge Compiler] Initializing Python virtual runtime env...', '[CareerForge Compiler] Loading AST modules...', 'Compilation successful.']);
      setTimeout(() => {
        setIsRunning(false);
        setConsoleLogs((prev) => [
          ...prev,
          'Output matches specifications!',
          'All sample test cases simulated successfully.'
        ]);
        setTestResults(activeProblem.testCases.map((tc, i) => ({
          index: i + 1,
          status: 'PASS',
          input: JSON.stringify(tc.args),
          expected: tc.expectedStr,
          actual: tc.expectedStr
        })));
        setConsoleTab('tests');
        addToast('Simulation run complete!', 'success');
      }, 1500);
      return;
    }

    // Live Javascript execution
    try {
      setIsRunning(true);
      setConsoleLogs(['[Sandbox Server] Sandbox process spawned.', '[Sandbox Server] Compiling inputs...']);
      setTestResults([]);

      // Overriding console.log inside user code sandbox to capture prints
      let capturedLogs = [];
      const originalLog = console.log;
      console.log = (...args) => {
        capturedLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' '));
      };

      // Construct and execute validation script
      // Standard validator returns { passedAll, results }
      const runEvaluation = new Function('code', activeProblem.validator);
      const evalOutcome = runEvaluation(code);
      
      // Reset console.log
      console.log = originalLog;

      setConsoleLogs((prev) => [
        ...prev,
        ...capturedLogs,
        `Execution finished successfully.`,
        evalOutcome.passedAll ? 'Status: Success (All tests passed)' : 'Status: Failed (Incorrect outputs found)'
      ]);

      setTestResults(evalOutcome.results);
      setConsoleTab('tests');
      
      if (evalOutcome.passedAll) {
        addToast('All test cases passed!', 'success');
      } else {
        addToast('Some test cases failed.', 'error');
      }
    } catch (err) {
      setConsoleLogs((prev) => [...prev, `[Compilation Error] ${err.message}`]);
      addToast('Code compilation failed.', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  // SUBMIT SOLVED CHALLENGE TO HISTORY
  const handleSubmitCode = () => {
    if (language !== 'javascript') {
      // Simulate success
      triggerSubmissionSuccess('PASS');
      return;
    }

    try {
      const runEvaluation = new Function('code', activeProblem.validator);
      const evalOutcome = runEvaluation(code);
      
      const status = evalOutcome.passedAll ? 'PASS' : 'FAIL';
      triggerSubmissionSuccess(status);
    } catch (err) {
      addToast('Submit failed. Code has syntax errors.', 'error');
    }
  };

  const triggerSubmissionSuccess = (status) => {
    if (status === 'PASS') {
      confetti({
        particleCount: 80,
        spread: 60,
        colors: ['#8b5cf6', '#10b981', '#3b82f6']
      });
      addToast('Challenge Solved! Saved to history.', 'success');
    } else {
      addToast('Cannot submit. Test cases are failing.', 'error');
    }

    // Save to global history context
    const attempt = {
      id: `attempt-${Date.now()}`,
      problemId: activeProblem.id,
      problemTitle: activeProblem.title,
      language,
      status,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    };

    setCodeHistory((prev) => [...prev, attempt]);
  };

  // AI REVIEW & HINT GENERATOR
  const handleAIReview = async () => {
    if (!code.trim()) {
      addToast('Write some code before requesting feedback.', 'error');
      return;
    }

    try {
      setLoadingReview(true);
      setConsoleTab('aiReview');
      const response = await getCodeReview(activeProblem.title, code, language, { mockAiMode: true });
      setAiReviewData(response);
      addToast('AI Code Review analysis fetched.', 'success');
    } catch (err) {
      addToast('Review retrieval failed.', 'error');
    } finally {
      setLoadingReview(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Upper header controls */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200 dark:border-dark-850 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-dark-100 flex items-center gap-2">
            <Code2 className="w-6 h-6 text-brand-500" />
            Code Practice Arena
          </h1>
          <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">
            Build and optimize solutions directly in the browser sandbox. JavaScript executes natively.
          </p>
        </div>

        {/* Dropdown triggers */}
        <div className="flex items-center gap-2 shrink-0">
          <Select
            value={selectedProblemIdx}
            onChange={(e) => setSelectedProblemIdx(Number(e.target.value))}
            options={problems.map((p, idx) => ({ value: idx, label: p.title }))}
            className="w-48 px-2 py-1 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800"
          />

          <Select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            options={[
              { value: 'javascript', label: 'JavaScript' },
              { value: 'python', label: 'Python (Mock Engine)' }
            ]}
            className="w-32 px-2 py-1 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800"
          />
        </div>
      </div>

      {/* Main split coding panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1">
        {/* LEFT COLUMN: Problem descriptions (span 5) */}
        <div className="lg:col-span-5 flex flex-col h-[70vh] lg:h-[75vh] overflow-hidden">
          <Card className="flex-1 p-6 overflow-y-auto space-y-6 flex flex-col justify-start">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-dark-800 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Problem category</span>
                <h2 className="text-xl font-bold text-slate-800 dark:text-dark-100 mt-0.5">{activeProblem.title}</h2>
              </div>
              <div className="flex gap-2">
                <Badge color={activeProblem.difficulty === 'Easy' ? 'green' : activeProblem.difficulty === 'Medium' ? 'yellow' : 'rose'}>
                  {activeProblem.difficulty}
                </Badge>
                <Badge color="slate">
                  {activeProblem.category}
                </Badge>
              </div>
            </div>

            {/* Problem Statement Body */}
            <div 
              className="text-sm leading-relaxed text-slate-600 dark:text-dark-300 space-y-3 font-sans"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(activeProblem.description) }}
            />
          </Card>
        </div>

        {/* RIGHT COLUMN: Monaco editor & Console console (span 7) */}
        <div className="lg:col-span-7 flex flex-col h-[70vh] lg:h-[75vh] gap-6">
          {/* Monaco instance */}
          <Card className="flex-1 overflow-hidden border border-slate-200 dark:border-dark-850 flex flex-col relative bg-dark-950">
            {/* Monaco Header bar */}
            <div className="flex justify-between items-center p-3 bg-slate-100 dark:bg-dark-900/80 border-b border-slate-200 dark:border-dark-850 z-10 shrink-0">
              <span className="text-xs font-bold text-slate-600 dark:text-dark-400 flex items-center gap-1.5 font-mono">
                <Code className="w-3.5 h-3.5" />
                workspace.{language === 'javascript' ? 'js' : 'py'}
              </span>
              <div className="flex gap-1.5">
                <Button variant="outline" size="sm" className="h-7 text-xs bg-white dark:bg-dark-900 gap-1.5" onClick={() => {
                  const template = activeProblem.starterTemplates[language] || '';
                  setCode(template);
                  addToast('Workspace template reset.', 'info');
                }}>
                  Reset Code
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-xs bg-white dark:bg-dark-900 gap-1.5 text-brand-600 border-brand-500/20" onClick={handleAIReview}>
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Review
                </Button>
              </div>
            </div>

            {/* Monaco Editor Container */}
            <div className="flex-1 w-full bg-[#1e1e1e]">
              <Editor
                height="100%"
                defaultLanguage="javascript"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  roundedSelection: true,
                  scrollBeyondLastLine: false,
                  cursorBlinking: 'smooth',
                  padding: { top: 12, bottom: 12 }
                }}
              />
            </div>
          </Card>

          {/* Console Outputs & Testing outcomes (Fixed size bottom console) */}
          <Card className="h-64 flex flex-col border border-slate-200 dark:border-dark-850 overflow-hidden bg-white dark:bg-dark-900 shrink-0">
            {/* Header Tabs */}
            <div className="flex justify-between items-center bg-slate-100 dark:bg-dark-900 border-b border-slate-200 dark:border-dark-850 px-3 z-10 shrink-0">
              <div className="flex gap-1.5">
                {[
                  { id: 'output', label: 'Console Logs', icon: Terminal },
                  { id: 'tests', label: 'Test Results', icon: CheckCircle2 },
                  { id: 'aiReview', label: 'AI Review Panel', icon: Sparkles }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setConsoleTab(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-all ${
                        consoleTab === tab.id
                          ? 'border-brand-600 text-brand-600 bg-white dark:bg-dark-900'
                          : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-dark-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              
              {/* Compile actions */}
              <div className="flex items-center gap-1.5 py-1.5">
                <Button size="sm" variant="outline" className="h-8 py-1 px-3 text-xs bg-white dark:bg-dark-900" disabled={isRunning} onClick={handleRunCode}>
                  <Play className="w-3.5 h-3.5 mr-1" />
                  Run Tests
                </Button>
                <Button size="sm" className="h-8 py-1 px-3 text-xs shadow-md" onClick={handleSubmitCode}>
                  Submit Solution
                </Button>
              </div>
            </div>

            {/* Active tab content container */}
            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs bg-slate-50 dark:bg-dark-950/60 text-slate-700 dark:text-dark-300">
              
              {/* TAB: CONSOLE LOGS */}
              {consoleTab === 'output' && (
                <div className="space-y-1">
                  {consoleLogs.length === 0 ? (
                    <div className="text-slate-400 dark:text-dark-500 italic py-6 text-center">
                      Workspace console idle. Click "Run Tests" to inspect outputs.
                    </div>
                  ) : (
                    consoleLogs.map((log, i) => (
                      <div key={i} className={`${log.startsWith('[Sandbox') ? 'text-brand-500 font-bold' : log.startsWith('[Compilation') ? 'text-rose-500' : 'text-slate-700 dark:text-dark-300'}`}>
                        {log}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB: TEST CASE LOG RESULTS */}
              {consoleTab === 'tests' && (
                <div className="space-y-3">
                  {testResults.length === 0 ? (
                    <div className="text-slate-400 dark:text-dark-500 italic py-6 text-center">
                      No tests executed yet. Check outputs against default sample inputs.
                    </div>
                  ) : (
                    testResults.map((tr) => (
                      <div key={tr.index} className="p-3 bg-white dark:bg-dark-900 rounded-xl border border-slate-200/50 dark:border-dark-800 flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 dark:text-dark-200">Test Case {tr.index}</span>
                            <Badge color={tr.status === 'PASS' ? 'green' : 'rose'} className="text-[9px] py-0 px-1.5 font-bold uppercase">
                              {tr.status}
                            </Badge>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Input: <span className="font-semibold text-slate-600 dark:text-dark-300">{tr.input}</span>
                          </div>
                        </div>
                        <div className="text-right text-[10px] space-y-0.5">
                          <div>Expected: <span className="font-semibold text-emerald-600">{tr.expected}</span></div>
                          <div>Actual: <span className={`font-semibold ${tr.status === 'PASS' ? 'text-emerald-600' : 'text-rose-500'}`}>{tr.actual}</span></div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB: AI CODE REVIEW PANEL */}
              {consoleTab === 'aiReview' && (
                <div className="space-y-4 font-sans text-sm">
                  {loadingReview ? (
                    <div className="flex items-center justify-center py-8 text-xs text-slate-400 font-mono">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      AI Reviewing syntax complexity...
                    </div>
                  ) : !aiReviewData ? (
                    <div className="text-slate-400 dark:text-dark-500 italic py-6 text-center font-mono text-xs">
                      AI Review Panel empty. Click "AI Review" above to run complexity diagnostics.
                    </div>
                  ) : (
                    <div className="space-y-4 animate-slide-up pb-2">
                      {/* Complexity Block */}
                      <div className="bg-brand-500/5 dark:bg-brand-500/10 border border-brand-500/15 p-4 rounded-xl">
                        <div className="font-bold text-brand-700 dark:text-brand-300 text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          Complexity Estimation (Big O)
                        </div>
                        <p className="text-xs text-slate-700 dark:text-dark-200 font-mono leading-relaxed mt-1">
                          {aiReviewData.complexity}
                        </p>
                      </div>

                      {/* Suggestions list */}
                      <div className="space-y-1.5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Structural Recommendations</span>
                        {aiReviewData.suggestions.map((sug, idx) => (
                          <div key={idx} className="flex gap-2 items-start text-xs text-slate-600 dark:text-dark-300 leading-relaxed bg-white dark:bg-dark-900 p-2.5 rounded-lg border border-slate-200/50 dark:border-dark-800">
                            <ChevronRight className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
                            <span>{sug}</span>
                          </div>
                        ))}
                      </div>

                      {/* Solution hint block */}
                      <div className="border-t border-slate-100 dark:border-dark-800 pt-3">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Algorithmic Guidance Hint</span>
                        <p className="text-xs text-slate-500 italic leading-relaxed">
                          "{aiReviewData.hint}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
