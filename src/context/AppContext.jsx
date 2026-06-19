import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const AppContext = createContext();

const initialResumeData = {
  personal: {
    fullName: 'Jane Doe',
    title: 'Senior Software Engineer',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 019-2834',
    location: 'San Francisco, CA',
    website: 'https://janedoe.dev',
    linkedin: 'https://linkedin.com/in/janedoe',
    github: 'https://github.com/janedoe',
  },
  summary: 'Passionate Senior Software Engineer with 6+ years of experience designing, building, and deploying scalable full-stack web applications. Expert in React, Node.js, TypeScript, and AWS cloud architectures. Proven track record of leading engineering teams, improving performance bottlenecks by 40%, and establishing robust CI/CD pipelines.',
  experience: [
    {
      id: 'exp-1',
      role: 'Lead Full Stack Engineer',
      company: 'TechSolutions Inc.',
      location: 'San Francisco, CA',
      startDate: 'Jan 2023',
      endDate: 'Present',
      bullets: [
        'Spearheaded the migration of a legacy monolithic platform into a modern microservices architecture using React, Node.js, and Docker, reducing page load times by 45%.',
        'Led a team of 6 engineers to build a new real-time analytics dashboard that handles 10M+ daily events.',
        'Mentored junior engineers and instituted strict code review practices to improve code quality and security standards.'
      ]
    },
    {
      id: 'exp-2',
      role: 'Software Engineer II',
      company: 'AppGrowth Media',
      location: 'Austin, TX',
      startDate: 'Mar 2020',
      endDate: 'Dec 2022',
      bullets: [
        'Developed scalable RESTful APIs in TypeScript/Express that powered native iOS and Android apps, serving over 2M active monthly users.',
        'Optimized PostgreSQL queries and Redis caching layers, reducing database CPU load by 30%.',
        'Collaborated closely with UX designers to implement pixel-perfect, accessible component libraries.'
      ]
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'University of California, Berkeley',
      location: 'Berkeley, CA',
      startDate: '2016',
      endDate: '2020',
      description: 'Graduated with Honors. Focus on Systems Architecture and Database Theory.'
    }
  ],
  skills: [
    { name: 'Languages', value: 'JavaScript, TypeScript, Python, SQL, HTML/CSS' },
    { name: 'Frontend', value: 'React, Next.js, Redux, Tailwind CSS, Webpack' },
    { name: 'Backend', value: 'Node.js, Express, Fastify, Django, PostgreSQL, MongoDB, Redis' },
    { name: 'DevOps & Tools', value: 'AWS (S3, EC2, Lambda), Docker, Git, CI/CD (GitHub Actions), Jest' }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'CareerForge Platform',
      technologies: 'React, Vite, Tailwind, Monaco Editor',
      description: 'Created a developer sandbox platform incorporating a live resume builder, microphone-active mock interviews, and in-browser sandboxed compiler.'
    },
    {
      id: 'proj-2',
      name: 'Serverless Task Pipeline',
      technologies: 'AWS Lambda, DynamoDB, Python, SQS',
      description: 'Architected a fully serverless, event-driven data ingestion pipeline, processing files upload at 200 items/second concurrently.'
    }
  ],
  certifications: [
    { name: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services', date: '2024' },
    { name: 'Certified Kubernetes Administrator (CKA)', issuer: 'The Linux Foundation', date: '2025' }
  ],
  sectionsOrder: ['experience', 'education', 'skills', 'projects', 'certifications']
};

export function AppProvider({ children }) {
  const [resumeData, setResumeData] = useLocalStorage('cf_resume_data', initialResumeData);
  const [interviewHistory, setInterviewHistory] = useLocalStorage('cf_interview_history', []);
  const [codeHistory, setCodeHistory] = useLocalStorage('cf_code_history', []);
  const [settings, setSettings] = useLocalStorage('cf_settings', {
    userName: 'Jane Doe',
    targetJob: 'Senior Software Engineer',
    theme: 'dark',
    mockAiMode: false, // Default to live AI mode since key is provided in .env
    geminiApiKey: '',
    openaiApiKey: '',
  });

  const [toasts, setToasts] = useState([]);

  // Toast notifications manager
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Auth toggle mock (auth-ready layout support)
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  return (
    <AppContext.Provider
      value={{
        resumeData,
        setResumeData,
        interviewHistory,
        setInterviewHistory,
        codeHistory,
        setCodeHistory,
        settings,
        setSettings,
        isAuthenticated,
        setIsAuthenticated,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
      {/* Toast Render Node */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium animate-slide-up duration-200 ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : toast.type === 'error'
                ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                : 'bg-indigo-50 dark:bg-indigo-950/90 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-current opacity-60 hover:opacity-100 transition-opacity ml-2"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
