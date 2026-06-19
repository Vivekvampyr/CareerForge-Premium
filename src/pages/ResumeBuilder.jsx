import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Button, Card, Input, Select, Badge } from '../components/ui';
import { generateResumeBulletSuggestion, generateResumeSummary } from '../services/ai';
import { 
  Sparkles, Plus, Trash2, ArrowUp, ArrowDown, Download, Check, Save, RotateCcw, FileText 
} from 'lucide-react';

export default function ResumeBuilder() {
  const { resumeData, setResumeData, settings, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('personal');
  const [template, setTemplate] = useState('modern'); // modern, minimal, executive
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [activeBulletField, setActiveBulletField] = useState({ expIdx: null, bulletIdx: null });
  const [aiLoading, setAiLoading] = useState(false);
  const [savingState, setSavingState] = useState('saved'); // saved, saving

  // Auto-save feedback trigger
  const triggerSave = (newData) => {
    setSavingState('saving');
    setResumeData(newData);
    setTimeout(() => setSavingState('saved'), 600);
  };

  // Section handling helpers
  const handlePersonalChange = (e) => {
    const { name, value } = e.target;
    const updated = {
      ...resumeData,
      personal: { ...resumeData.personal, [name]: value }
    };
    triggerSave(updated);
  };

  const handleSummaryChange = (e) => {
    const updated = { ...resumeData, summary: e.target.value };
    triggerSave(updated);
  };

  // WORK EXPERIENCE HANDLERS
  const handleExperienceChange = (idx, field, value) => {
    const newExp = [...resumeData.experience];
    newExp[idx][field] = value;
    triggerSave({ ...resumeData, experience: newExp });
  };

  const handleBulletChange = (expIdx, bulletIdx, value) => {
    const newExp = [...resumeData.experience];
    newExp[expIdx].bullets[bulletIdx] = value;
    triggerSave({ ...resumeData, experience: newExp });
  };

  const addExperience = () => {
    const newExp = [
      ...resumeData.experience,
      {
        id: `exp-${Date.now()}`,
        role: 'Software Engineer',
        company: 'New Company',
        location: '',
        startDate: '',
        endDate: '',
        bullets: ['Accomplished X, measured by Y, by doing Z.']
      }
    ];
    triggerSave({ ...resumeData, experience: newExp });
    addToast('Experience entry added', 'success');
  };

  const deleteExperience = (idx) => {
    const newExp = resumeData.experience.filter((_, i) => i !== idx);
    triggerSave({ ...resumeData, experience: newExp });
    addToast('Experience entry removed', 'info');
  };

  const addBullet = (expIdx) => {
    const newExp = [...resumeData.experience];
    newExp[expIdx].bullets.push('Accomplished X, measured by Y, by doing Z.');
    triggerSave({ ...resumeData, experience: newExp });
  };

  const deleteBullet = (expIdx, bulletIdx) => {
    const newExp = [...resumeData.experience];
    newExp[expIdx].bullets = newExp[expIdx].bullets.filter((_, i) => i !== bulletIdx);
    triggerSave({ ...resumeData, experience: newExp });
  };

  // EDUCATION HANDLERS
  const handleEducationChange = (idx, field, value) => {
    const newEdu = [...resumeData.education];
    newEdu[idx][field] = value;
    triggerSave({ ...resumeData, education: newEdu });
  };

  const addEducation = () => {
    const newEdu = [
      ...resumeData.education,
      {
        id: `edu-${Date.now()}`,
        degree: 'Degree / Major',
        school: 'University Name',
        location: '',
        startDate: '',
        endDate: '',
        description: ''
      }
    ];
    triggerSave({ ...resumeData, education: newEdu });
  };

  const deleteEducation = (idx) => {
    const newEdu = resumeData.education.filter((_, i) => i !== idx);
    triggerSave({ ...resumeData, education: newEdu });
  };

  // SKILLS HANDLERS
  const handleSkillChange = (idx, field, value) => {
    const newSkills = [...resumeData.skills];
    newSkills[idx][field] = value;
    triggerSave({ ...resumeData, skills: newSkills });
  };

  const addSkillCategory = () => {
    const newSkills = [
      ...resumeData.skills,
      { name: 'Category Label', value: 'Skill1, Skill2, Skill3' }
    ];
    triggerSave({ ...resumeData, skills: newSkills });
  };

  const deleteSkillCategory = (idx) => {
    const newSkills = resumeData.skills.filter((_, i) => i !== idx);
    triggerSave({ ...resumeData, skills: newSkills });
  };

  // PROJECTS HANDLERS
  const handleProjectChange = (idx, field, value) => {
    const newProj = [...resumeData.projects];
    newProj[idx][field] = value;
    triggerSave({ ...resumeData, projects: newProj });
  };

  const addProject = () => {
    const newProj = [
      ...resumeData.projects,
      {
        id: `proj-${Date.now()}`,
        name: 'New Project',
        technologies: 'Tech stack',
        description: 'Describe what you built and the impact.'
      }
    ];
    triggerSave({ ...resumeData, projects: newProj });
  };

  const deleteProject = (idx) => {
    const newProj = resumeData.projects.filter((_, i) => i !== idx);
    triggerSave({ ...resumeData, projects: newProj });
  };

  // CERTIFICATIONS HANDLERS
  const handleCertChange = (idx, field, value) => {
    const newCerts = [...resumeData.certifications];
    newCerts[idx][field] = value;
    triggerSave({ ...resumeData, certifications: newCerts });
  };

  const addCertification = () => {
    const newCerts = [
      ...resumeData.certifications,
      { name: 'Certification Name', issuer: 'Issuer Org', date: '' }
    ];
    triggerSave({ ...resumeData, certifications: newCerts });
  };

  const deleteCertification = (idx) => {
    const newCerts = resumeData.certifications.filter((_, i) => i !== idx);
    triggerSave({ ...resumeData, certifications: newCerts });
  };

  // REORDER SECTIONS HELPER
  const moveSection = (index, direction) => {
    const sections = [...resumeData.sectionsOrder];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    // Swap
    const temp = sections[index];
    sections[index] = sections[targetIndex];
    sections[targetIndex] = temp;

    triggerSave({ ...resumeData, sectionsOrder: sections });
    addToast('Sections layout reordered', 'info');
  };

  // AI ACTIONS
  const handleAIBulletOptimize = async (expIdx, bulletIdx, currentText) => {
    try {
      setAiLoading(true);
      setActiveBulletField({ expIdx, bulletIdx });
      const suggestedText = await generateResumeBulletSuggestion(currentText, settings.targetJob, { mockAiMode: true });
      setAiSuggestions(suggestedText);
    } catch (err) {
      addToast('AI suggestion failed', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAISuggestion = () => {
    if (aiSuggestions && activeBulletField.expIdx !== null && activeBulletField.bulletIdx !== null) {
      handleBulletChange(activeBulletField.expIdx, activeBulletField.bulletIdx, aiSuggestions);
      setAiSuggestions(null);
      setActiveBulletField({ expIdx: null, bulletIdx: null });
      addToast('AI suggestion applied!', 'success');
    }
  };

  const handleAISummaryOptimize = async () => {
    try {
      setAiLoading(true);
      const points = resumeData.experience.map(e => `${e.role} at ${e.company}`);
      const summaryText = await generateResumeSummary(points, settings.targetJob, { mockAiMode: true });
      triggerSave({ ...resumeData, summary: summaryText });
      addToast('AI Professional Summary updated!', 'success');
    } catch (err) {
      addToast('AI Summary generation failed', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  // PRINT TRIGGER
  const handleExportPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top action header block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-dark-850 pb-4 no-print">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-dark-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-brand-500" />
            Resume Builder
          </h1>
          <p className="text-slate-500 dark:text-dark-400 text-sm mt-1">
            Fill in the details below and download a professional PDF matching modern recruitment standards.
          </p>
        </div>

        {/* Templates selector & Download */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex bg-slate-100 dark:bg-dark-850 p-1 rounded-xl border border-slate-200/50 dark:border-dark-800">
            {['modern', 'minimal', 'executive'].map((t) => (
              <button
                key={t}
                onClick={() => setTemplate(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                  template === t
                    ? 'bg-white dark:bg-dark-900 text-brand-600 dark:text-brand-400 shadow-sm border border-slate-200/50 dark:border-dark-800/80'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-dark-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <Button onClick={handleExportPrint} className="gap-1.5 shadow-md">
            <Download className="w-4 h-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Main split work layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COMPONENT: Forms editor (span 5) */}
        <div className="lg:col-span-5 space-y-6 no-print">
          {/* Section Selector Pills */}
          <div className="flex flex-wrap gap-1.5 bg-slate-100/60 dark:bg-dark-900/50 p-1.5 rounded-xl border border-slate-200/40 dark:border-dark-850/40">
            {[
              { id: 'personal', label: 'Contact' },
              { id: 'summary', label: 'Summary' },
              { id: 'experience', label: 'Experience' },
              { id: 'education', label: 'Education' },
              { id: 'skills', label: 'Skills' },
              { id: 'projects', label: 'Projects' },
              { id: 'certifications', label: 'Certs' },
              { id: 'layout', label: 'Sections' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-dark-400 hover:bg-slate-200/50 dark:hover:bg-dark-850'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Card className="p-6 space-y-6">
            {/* Status indicator */}
            <div className="flex items-center justify-between text-xs text-slate-400 dark:text-dark-500 border-b border-slate-100 dark:border-dark-800 pb-2">
              <span className="uppercase font-bold tracking-wider">{activeTab} Details</span>
              <span className="flex items-center gap-1">
                {savingState === 'saving' ? (
                  <>
                    <Save className="w-3 h-3 animate-spin text-brand-500" />
                    Autosaving draft...
                  </>
                ) : (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    Saved to draft
                  </>
                )}
              </span>
            </div>

            {/* TAB: PERSONAL */}
            {activeTab === 'personal' && (
              <div className="space-y-4">
                <Input
                  label="Full Name"
                  name="fullName"
                  value={resumeData.personal.fullName}
                  onChange={handlePersonalChange}
                  placeholder="Jane Doe"
                />
                <Input
                  label="Professional Title"
                  name="title"
                  value={resumeData.personal.title}
                  onChange={handlePersonalChange}
                  placeholder="Senior Software Engineer"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Email Address"
                    name="email"
                    type="email"
                    value={resumeData.personal.email}
                    onChange={handlePersonalChange}
                    placeholder="email@example.com"
                  />
                  <Input
                    label="Phone Number"
                    name="phone"
                    value={resumeData.personal.phone}
                    onChange={handlePersonalChange}
                    placeholder="+1 555-0100"
                  />
                </div>
                <Input
                  label="Location"
                  name="location"
                  value={resumeData.personal.location}
                  onChange={handlePersonalChange}
                  placeholder="City, State"
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    label="Website"
                    name="website"
                    value={resumeData.personal.website}
                    onChange={handlePersonalChange}
                    placeholder="https://yoursite.com"
                  />
                  <Input
                    label="LinkedIn"
                    name="linkedin"
                    value={resumeData.personal.linkedin}
                    onChange={handlePersonalChange}
                    placeholder="LinkedIn link"
                  />
                  <Input
                    label="GitHub"
                    name="github"
                    value={resumeData.personal.github}
                    onChange={handlePersonalChange}
                    placeholder="GitHub profile URL"
                  />
                </div>
              </div>
            )}

            {/* TAB: SUMMARY */}
            {activeTab === 'summary' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-slate-500 dark:text-dark-400">Professional Summary Statement</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs text-brand-600 border-brand-500/30 hover:bg-brand-50 dark:hover:bg-brand-950/20"
                    onClick={handleAISummaryOptimize}
                    disabled={aiLoading}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Summary Rewrite
                  </Button>
                </div>
                <textarea
                  rows={6}
                  value={resumeData.summary}
                  onChange={handleSummaryChange}
                  className="w-full p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 rounded-xl text-sm focus:outline-none focus:border-brand-500/10 text-slate-800 dark:text-dark-100"
                  placeholder="A short profile highlighting your experiences and credentials."
                />
              </div>
            )}

            {/* TAB: EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="space-y-6">
                {resumeData.experience.map((exp, expIdx) => (
                  <div key={exp.id} className="p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 rounded-xl space-y-3 relative group">
                    <button
                      onClick={() => deleteExperience(expIdx)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Role / Title"
                        value={exp.role}
                        onChange={(e) => handleExperienceChange(expIdx, 'role', e.target.value)}
                      />
                      <Input
                        label="Company Name"
                        value={exp.company}
                        onChange={(e) => handleExperienceChange(expIdx, 'company', e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        label="Dates"
                        value={exp.startDate}
                        placeholder="e.g. Jan 2021"
                        onChange={(e) => handleExperienceChange(expIdx, 'startDate', e.target.value)}
                      />
                      <Input
                        label="to"
                        value={exp.endDate}
                        placeholder="e.g. Present"
                        onChange={(e) => handleExperienceChange(expIdx, 'endDate', e.target.value)}
                      />
                      <Input
                        label="Location"
                        value={exp.location}
                        placeholder="e.g. SF, CA"
                        onChange={(e) => handleExperienceChange(expIdx, 'location', e.target.value)}
                      />
                    </div>

                    {/* Bullets */}
                    <div className="space-y-2 pt-2 border-t border-slate-200/50 dark:border-dark-800">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Impact Bullets</span>
                      {exp.bullets.map((b, bulletIdx) => (
                        <div key={bulletIdx} className="flex gap-2 items-center">
                          <input
                            value={b}
                            onChange={(e) => handleBulletChange(expIdx, bulletIdx, e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 rounded-lg text-xs focus:outline-none"
                          />
                          <button
                            title="Improve with AI"
                            onClick={() => handleAIBulletOptimize(expIdx, bulletIdx, b)}
                            disabled={aiLoading}
                            className="p-1.5 border border-brand-500/20 bg-brand-500/10 rounded-lg text-brand-600 dark:text-brand-400 hover:bg-brand-500/20"
                          >
                            <Sparkles className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => deleteBullet(expIdx, bulletIdx)}
                            className="p-1.5 border border-slate-200 dark:border-dark-800 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-dark-800"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        className="py-1 px-2.5 h-7 text-xs border-dashed gap-1"
                        onClick={() => addBullet(expIdx)}
                      >
                        <Plus className="w-3 h-3" />
                        Add Bullet
                      </Button>
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full gap-1 text-xs py-2" onClick={addExperience}>
                  <Plus className="w-4.5 h-4.5" />
                  Add Work Experience
                </Button>
              </div>
            )}

            {/* TAB: EDUCATION */}
            {activeTab === 'education' && (
              <div className="space-y-6">
                {resumeData.education.map((edu, eduIdx) => (
                  <div key={edu.id} className="p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 rounded-xl space-y-3 relative group">
                    <button
                      onClick={() => deleteEducation(eduIdx)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Input
                      label="School / University"
                      value={edu.school}
                      onChange={(e) => handleEducationChange(eduIdx, 'school', e.target.value)}
                    />
                    <Input
                      label="Degree / Major"
                      value={edu.degree}
                      onChange={(e) => handleEducationChange(eduIdx, 'degree', e.target.value)}
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <Input
                        label="Start Year"
                        value={edu.startDate}
                        onChange={(e) => handleEducationChange(eduIdx, 'startDate', e.target.value)}
                      />
                      <Input
                        label="End Year"
                        value={edu.endDate}
                        onChange={(e) => handleEducationChange(eduIdx, 'endDate', e.target.value)}
                      />
                      <Input
                        label="Location"
                        value={edu.location}
                        onChange={(e) => handleEducationChange(eduIdx, 'location', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full gap-1 text-xs py-2" onClick={addEducation}>
                  <Plus className="w-4.5 h-4.5" />
                  Add Education Entry
                </Button>
              </div>
            )}

            {/* TAB: SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                {resumeData.skills.map((skill, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 rounded-xl space-y-3 relative group">
                    <button
                      onClick={() => deleteSkillCategory(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Input
                      label="Skill Group (e.g. Backend)"
                      value={skill.name}
                      onChange={(e) => handleSkillChange(idx, 'name', e.target.value)}
                    />
                    <Input
                      label="Technologies (comma separated)"
                      value={skill.value}
                      onChange={(e) => handleSkillChange(idx, 'value', e.target.value)}
                    />
                  </div>
                ))}
                <Button variant="secondary" className="w-full gap-1 text-xs py-2" onClick={addSkillCategory}>
                  <Plus className="w-4.5 h-4.5" />
                  Add Skill Group
                </Button>
              </div>
            )}

            {/* TAB: PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                {resumeData.projects.map((proj, idx) => (
                  <div key={proj.id} className="p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 rounded-xl space-y-3 relative group">
                    <button
                      onClick={() => deleteProject(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Input
                      label="Project Name"
                      value={proj.name}
                      onChange={(e) => handleProjectChange(idx, 'name', e.target.value)}
                    />
                    <Input
                      label="Technologies Used"
                      value={proj.technologies}
                      onChange={(e) => handleProjectChange(idx, 'technologies', e.target.value)}
                    />
                    <Input
                      label="Description"
                      value={proj.description}
                      onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                    />
                  </div>
                ))}
                <Button variant="secondary" className="w-full gap-1 text-xs py-2" onClick={addProject}>
                  <Plus className="w-4.5 h-4.5" />
                  Add Project Entry
                </Button>
              </div>
            )}

            {/* TAB: CERTIFICATIONS */}
            {activeTab === 'certifications' && (
              <div className="space-y-6">
                {resumeData.certifications.map((cert, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 dark:bg-dark-850 border border-slate-200/50 dark:border-dark-800 rounded-xl space-y-3 relative group">
                    <button
                      onClick={() => deleteCertification(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-rose-500/10 text-rose-500 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Input
                      label="Certification Title"
                      value={cert.name}
                      onChange={(e) => handleCertChange(idx, 'name', e.target.value)}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="Issuer Organization"
                        value={cert.issuer}
                        onChange={(e) => handleCertChange(idx, 'issuer', e.target.value)}
                      />
                      <Input
                        label="Date Achieved"
                        value={cert.date}
                        placeholder="e.g. 2024"
                        onChange={(e) => handleCertChange(idx, 'date', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full gap-1 text-xs py-2" onClick={addCertification}>
                  <Plus className="w-4.5 h-4.5" />
                  Add Certification
                </Button>
              </div>
            )}

            {/* TAB: REORDER SECTIONS LAYOUT */}
            {activeTab === 'layout' && (
              <div className="space-y-4">
                <span className="text-xs text-slate-500 dark:text-dark-400">
                  Control the ordering flow of resume modules below. Click arrows to swap.
                </span>
                <div className="space-y-2 pt-2">
                  {resumeData.sectionsOrder.map((section, idx) => (
                    <div
                      key={section}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-800 rounded-xl"
                    >
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-dark-300">
                        {section}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                          className="p-1 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={idx === resumeData.sectionsOrder.length - 1}
                          onClick={() => moveSection(idx, 1)}
                          className="p-1 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-850 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* AI Bullet Improvement panel */}
          {aiSuggestions && (
            <Card className="p-4 bg-brand-50/70 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-900 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand-500" />
                  AI Suggested Optimization
                </span>
                <button
                  onClick={() => {
                    setAiSuggestions(null);
                    setActiveBulletField({ expIdx: null, bulletIdx: null });
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-dark-300 italic bg-white dark:bg-dark-900/40 p-3 rounded-lg border border-brand-200/50 dark:border-brand-900/30">
                "{aiSuggestions}"
              </p>
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="outline" className="text-xs py-1" onClick={() => handleAIBulletOptimize(activeBulletField.expIdx, activeBulletField.bulletIdx, resumeData.experience[activeBulletField.expIdx].bullets[activeBulletField.bulletIdx])}>
                  Regenerate
                </Button>
                <Button size="sm" className="text-xs py-1" onClick={applyAISuggestion}>
                  Accept Suggestion
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* RIGHT COMPONENT: Resume Live Render Pane (span 7) */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 max-h-[85vh] lg:overflow-y-auto bg-slate-200 dark:bg-dark-900 p-4 md:p-8 rounded-2xl border border-slate-300/60 dark:border-dark-850/60 shadow-inner flex flex-col justify-start">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-dark-500 mb-3 text-center no-print">
            Resume Canvas Rendering ({template} layout)
          </div>

          {/* Printable Resume Container */}
          <div
            id="resume-preview-root"
            className={`w-full bg-white text-slate-900 p-8 shadow-2xl rounded-lg mx-auto print:shadow-none print:rounded-none min-h-[29.7cm] flex flex-col justify-between ${
              template === 'minimal' ? 'font-serif' : 'font-sans'
            }`}
            style={{
              width: '100%',
              maxWidth: '210mm',
            }}
          >
            {/* RENDER TEMPLATE: MODERN */}
            {template === 'modern' && (
              <div className="flex flex-col gap-6 h-full flex-1">
                {/* Header Banner */}
                <div className="border-b border-indigo-900/10 pb-4">
                  <h1 className="text-3xl font-extrabold uppercase tracking-tight text-indigo-950 font-sans">
                    {resumeData.personal.fullName || 'YOUR NAME'}
                  </h1>
                  <h2 className="text-sm font-bold text-indigo-600 tracking-wider uppercase mt-1">
                    {resumeData.personal.title || 'Target Job Title'}
                  </h2>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500 mt-2 font-medium">
                    {resumeData.personal.email && <span>{resumeData.personal.email}</span>}
                    {resumeData.personal.phone && <span>&bull; {resumeData.personal.phone}</span>}
                    {resumeData.personal.location && <span>&bull; {resumeData.personal.location}</span>}
                    {resumeData.personal.website && (
                      <a href={resumeData.personal.website} target="_blank" className="underline">&bull; Portfolio</a>
                    )}
                    {resumeData.personal.github && (
                      <a href={resumeData.personal.github} target="_blank" className="underline">&bull; GitHub</a>
                    )}
                    {resumeData.personal.linkedin && (
                      <a href={resumeData.personal.linkedin} target="_blank" className="underline">&bull; LinkedIn</a>
                    )}
                  </div>
                </div>

                {/* Professional Summary */}
                {resumeData.summary && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-2 border-b border-slate-100 pb-1">
                      Professional Profile
                    </h3>
                    <p className="text-[11px] leading-relaxed text-slate-700 text-justify">
                      {resumeData.summary}
                    </p>
                  </div>
                )}

                {/* Flexible Ordered Modules */}
                {resumeData.sectionsOrder.map((section) => {
                  if (section === 'experience' && resumeData.experience.length > 0) {
                    return (
                      <div key={section}>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-3 border-b border-slate-100 pb-1">
                          Professional Experience
                        </h3>
                        <div className="space-y-4">
                          {resumeData.experience.map((exp) => (
                            <div key={exp.id} className="space-y-1.5">
                              <div className="flex justify-between items-baseline">
                                <span className="text-xs font-extrabold text-slate-800">{exp.role}</span>
                                <span className="text-[10px] text-slate-400 font-semibold">{exp.startDate} – {exp.endDate}</span>
                              </div>
                              <div className="flex justify-between items-baseline text-[10px] font-bold text-indigo-600/90">
                                <span>{exp.company}</span>
                                <span>{exp.location}</span>
                              </div>
                              <ul className="list-disc list-inside space-y-1 text-[10px] text-slate-700 pl-1">
                                {exp.bullets.map((b, bidx) => (
                                  <li key={bidx} className="leading-relaxed pl-1 text-justify">{b}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'education' && resumeData.education.length > 0) {
                    return (
                      <div key={section}>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-3 border-b border-slate-100 pb-1">
                          Education History
                        </h3>
                        <div className="space-y-3">
                          {resumeData.education.map((edu) => (
                            <div key={edu.id} className="text-[10px]">
                              <div className="flex justify-between items-baseline font-bold text-slate-800">
                                <span>{edu.degree}</span>
                                <span className="text-slate-400">{edu.startDate} – {edu.endDate}</span>
                              </div>
                              <div className="flex justify-between items-baseline text-slate-500 mt-0.5">
                                <span>{edu.school}</span>
                                <span>{edu.location}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'skills' && resumeData.skills.length > 0) {
                    return (
                      <div key={section}>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-2 border-b border-slate-100 pb-1">
                          Technical Competencies
                        </h3>
                        <div className="space-y-1 text-[10px]">
                          {resumeData.skills.map((skill, idx) => (
                            <div key={idx} className="flex gap-2">
                              <span className="font-extrabold text-slate-800 w-28 shrink-0">{skill.name}:</span>
                              <span className="text-slate-600">{skill.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'projects' && resumeData.projects.length > 0) {
                    return (
                      <div key={section}>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-3 border-b border-slate-100 pb-1">
                          Key Projects
                        </h3>
                        <div className="space-y-3">
                          {resumeData.projects.map((proj) => (
                            <div key={proj.id} className="text-[10px] space-y-0.5">
                              <div className="flex justify-between items-baseline">
                                <span className="font-extrabold text-slate-800">{proj.name}</span>
                                <span className="text-[9px] text-slate-400 font-semibold">{proj.technologies}</span>
                              </div>
                              <p className="text-slate-600 leading-relaxed text-justify">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'certifications' && resumeData.certifications.length > 0) {
                    return (
                      <div key={section}>
                        <h3 className="text-xs font-bold uppercase tracking-widest text-indigo-900 mb-2 border-b border-slate-100 pb-1">
                          Certifications & Honors
                        </h3>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          {resumeData.certifications.map((cert, idx) => (
                            <div key={idx} className="flex justify-between border-l border-indigo-600/35 pl-2">
                              <div>
                                <span className="font-bold text-slate-800 block leading-tight">{cert.name}</span>
                                <span className="text-slate-400 text-[9px] mt-0.5 block">{cert.issuer}</span>
                              </div>
                              <span className="text-slate-400 shrink-0 text-[9px]">{cert.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}

            {/* RENDER TEMPLATE: MINIMAL */}
            {template === 'minimal' && (
              <div className="flex flex-col gap-5 h-full flex-1 text-slate-900">
                <div className="text-center space-y-2 pb-2">
                  <h1 className="text-3xl tracking-wide uppercase text-slate-900 font-normal">
                    {resumeData.personal.fullName || 'YOUR NAME'}
                  </h1>
                  <div className="flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-[10px] text-slate-600">
                    {resumeData.personal.email && <span>{resumeData.personal.email}</span>}
                    {resumeData.personal.phone && <span>| {resumeData.personal.phone}</span>}
                    {resumeData.personal.location && <span>| {resumeData.personal.location}</span>}
                    {resumeData.personal.website && <span>| {resumeData.personal.website}</span>}
                  </div>
                </div>

                {resumeData.summary && (
                  <div className="text-[11px] leading-relaxed text-justify text-slate-700 italic border-t border-b border-slate-200 py-2">
                    {resumeData.summary}
                  </div>
                )}

                {resumeData.sectionsOrder.map((section) => {
                  if (section === 'experience' && resumeData.experience.length > 0) {
                    return (
                      <div key={section} className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5">
                          Professional Experience
                        </h3>
                        <div className="space-y-3">
                          {resumeData.experience.map((exp) => (
                            <div key={exp.id} className="text-[10px] space-y-0.5">
                              <div className="flex justify-between items-baseline font-bold">
                                <span>{exp.role} &bull; <span className="font-normal italic text-slate-600">{exp.company}</span></span>
                                <span className="font-normal text-slate-500">{exp.startDate} – {exp.endDate}</span>
                              </div>
                              <ul className="list-disc list-inside space-y-0.5 text-slate-600 pl-1">
                                {exp.bullets.map((b, bidx) => (
                                  <li key={bidx} className="leading-normal text-justify">{b}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'education' && resumeData.education.length > 0) {
                    return (
                      <div key={section} className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5">
                          Education History
                        </h3>
                        <div className="space-y-2">
                          {resumeData.education.map((edu) => (
                            <div key={edu.id} className="text-[10px] flex justify-between">
                              <div>
                                <span className="font-bold">{edu.school}</span> &mdash; <span className="italic text-slate-600">{edu.degree}</span>
                              </div>
                              <span className="text-slate-500">{edu.startDate} – {edu.endDate}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'skills' && resumeData.skills.length > 0) {
                    return (
                      <div key={section} className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5">
                          Skills Summary
                        </h3>
                        <div className="space-y-0.5 text-[10px]">
                          {resumeData.skills.map((skill, idx) => (
                            <div key={idx} className="flex">
                              <span className="font-bold text-slate-800 w-28 shrink-0">{skill.name}:</span>
                              <span className="text-slate-600">{skill.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'projects' && resumeData.projects.length > 0) {
                    return (
                      <div key={section} className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5">
                          Key Projects
                        </h3>
                        <div className="space-y-2">
                          {resumeData.projects.map((proj) => (
                            <div key={proj.id} className="text-[10px] space-y-0.5">
                              <div className="flex justify-between font-bold">
                                <span>{proj.name} <span className="font-normal text-[9px] italic text-slate-500">({proj.technologies})</span></span>
                              </div>
                              <p className="text-slate-600 leading-normal">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'certifications' && resumeData.certifications.length > 0) {
                    return (
                      <div key={section} className="space-y-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5">
                          Certifications
                        </h3>
                        <ul className="list-disc list-inside grid grid-cols-2 gap-1 text-[10px] text-slate-600 pl-1">
                          {resumeData.certifications.map((cert, idx) => (
                            <li key={idx}>
                              <span className="font-bold text-slate-800">{cert.name}</span> ({cert.issuer}, {cert.date})
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}

            {/* RENDER TEMPLATE: EXECUTIVE */}
            {template === 'executive' && (
              <div className="flex flex-col gap-6 h-full flex-1">
                <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                  <div>
                    <h1 className="text-2xl font-bold uppercase tracking-tight text-slate-900">
                      {resumeData.personal.fullName || 'YOUR NAME'}
                    </h1>
                    <h2 className="text-xs font-semibold text-slate-600 tracking-widest uppercase mt-0.5">
                      {resumeData.personal.title || 'Target Job Title'}
                    </h2>
                  </div>
                  <div className="text-right text-[9px] text-slate-500 space-y-0.5">
                    {resumeData.personal.location && <div className="font-bold text-slate-700">{resumeData.personal.location}</div>}
                    {resumeData.personal.email && <div>{resumeData.personal.email}</div>}
                    {resumeData.personal.phone && <div>{resumeData.personal.phone}</div>}
                    <div className="flex justify-end gap-1 font-semibold text-indigo-700">
                      {resumeData.personal.website && <a href={resumeData.personal.website} target="_blank">Portfolio</a>}
                      {resumeData.personal.github && <a href={resumeData.personal.github} target="_blank">&bull; GitHub</a>}
                    </div>
                  </div>
                </div>

                {resumeData.summary && (
                  <p className="text-[11px] leading-relaxed text-justify text-slate-700">
                    {resumeData.summary}
                  </p>
                )}

                {resumeData.sectionsOrder.map((section) => {
                  if (section === 'experience' && resumeData.experience.length > 0) {
                    return (
                      <div key={section} className="grid grid-cols-4 gap-4">
                        <div className="col-span-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 border-r border-slate-200 pr-2">
                          Experience
                        </div>
                        <div className="col-span-3 space-y-4">
                          {resumeData.experience.map((exp) => (
                            <div key={exp.id} className="space-y-1">
                              <div className="flex justify-between items-baseline font-bold text-[10px]">
                                <span className="text-slate-800">{exp.role}</span>
                                <span className="text-slate-400 font-medium">{exp.startDate} &ndash; {exp.endDate}</span>
                              </div>
                              <div className="text-[9px] font-semibold text-slate-600 italic">
                                {exp.company} &bull; {exp.location}
                              </div>
                              <ul className="list-disc list-inside space-y-0.5 text-[10px] text-slate-600 pl-1">
                                {exp.bullets.map((b, bidx) => (
                                  <li key={bidx} className="leading-relaxed pl-1 text-justify">{b}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'education' && resumeData.education.length > 0) {
                    return (
                      <div key={section} className="grid grid-cols-4 gap-4">
                        <div className="col-span-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 border-r border-slate-200 pr-2">
                          Education
                        </div>
                        <div className="col-span-3 space-y-3">
                          {resumeData.education.map((edu) => (
                            <div key={edu.id} className="text-[10px] space-y-0.5">
                              <div className="flex justify-between items-baseline font-bold text-slate-800">
                                <span>{edu.degree}</span>
                                <span className="text-slate-400">{edu.startDate} &ndash; {edu.endDate}</span>
                              </div>
                              <div className="text-slate-600">{edu.school}, {edu.location}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'skills' && resumeData.skills.length > 0) {
                    return (
                      <div key={section} className="grid grid-cols-4 gap-4">
                        <div className="col-span-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 border-r border-slate-200 pr-2">
                          Expertise
                        </div>
                        <div className="col-span-3 space-y-1 text-[10px]">
                          {resumeData.skills.map((skill, idx) => (
                            <div key={idx} className="flex">
                              <span className="font-extrabold text-slate-800 w-24 shrink-0">{skill.name}:</span>
                              <span className="text-slate-600">{skill.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'projects' && resumeData.projects.length > 0) {
                    return (
                      <div key={section} className="grid grid-cols-4 gap-4">
                        <div className="col-span-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 border-r border-slate-200 pr-2">
                          Projects
                        </div>
                        <div className="col-span-3 space-y-3">
                          {resumeData.projects.map((proj) => (
                            <div key={proj.id} className="text-[10px] space-y-0.5">
                              <div className="flex justify-between items-baseline font-bold text-slate-800">
                                <span>{proj.name}</span>
                                <span className="text-[9px] text-slate-400 font-semibold">{proj.technologies}</span>
                              </div>
                              <p className="text-slate-600 text-justify">{proj.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  if (section === 'certifications' && resumeData.certifications.length > 0) {
                    return (
                      <div key={section} className="grid grid-cols-4 gap-4">
                        <div className="col-span-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-900 border-r border-slate-200 pr-2">
                          Certs
                        </div>
                        <div className="col-span-3 space-y-1 text-[10px]">
                          {resumeData.certifications.map((cert, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span className="font-bold text-slate-800">{cert.name}</span>
                              <span className="text-slate-400 font-semibold">{cert.issuer} &bull; {cert.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 text-center text-[8px] text-slate-300 uppercase tracking-widest mt-auto">
              Generated via CareerForge Premium Plus Sandbox
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
