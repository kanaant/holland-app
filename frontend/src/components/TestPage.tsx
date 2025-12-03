import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTestStructure, QuestionObject } from '../data/multiLanguageTestStructure';
import { useLanguage } from '../contexts/LanguageContext';
import { TestAnswers } from '../types';
import { translations } from '../data/translations';
import gsap from 'gsap';

const TestPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [answers, setAnswers] = useState<TestAnswers>({ activities: {} });
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Get test structure based on selected language
  const testStructure = getTestStructure(language);
  
  // Get current translations
  const t = translations[language];

  // Flatten the structure into a linear array of steps (categories)
  const steps = useMemo(() => {
    const flattenedSteps: { 
      sectionIndex: number; 
      sectionTitle: string;
      answerType: string;
      scale?: number[];
      categoryType: string; 
      questions: (string | QuestionObject)[] 
    }[] = [];

    testStructure.sections.forEach((section, sIndex) => {
      Object.entries(section.categories).forEach(([type, questions]) => {
        flattenedSteps.push({
          sectionIndex: sIndex,
          sectionTitle: section.title,
          answerType: section.answer_type,
          scale: section.scale,
          categoryType: type,
          questions: questions as (string | QuestionObject)[]
        });
      });
    });

    return flattenedSteps;
  }, [testStructure]);

  // Load saved answers from localStorage
  useEffect(() => {
    const savedAnswers = localStorage.getItem('testAnswers');
    if (savedAnswers) {
      setAnswers(JSON.parse(savedAnswers));
    }
  }, []);

  // Save answers to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('testAnswers', JSON.stringify(answers));
  }, [answers]);

  // Animation for step change
  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(cardRef.current,
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" }
      );
    }
    // Scroll to top of card on step change
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStepIndex]);

  const handleAnswerChange = (questionId: string, value: boolean | number | string) => {
    setAnswers(prev => ({
      ...prev,
      activities: {
        ...prev.activities,
        [questionId]: value
      }
    }));
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      navigate('/result');
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const currentStep = steps[currentStepIndex];

  const renderQuestion = (questionItem: string | QuestionObject, questionIndex: number) => {
    // Determine properties based on whether it's a string or object
    const isObject = typeof questionItem !== 'string';
    const questionText = isObject ? (questionItem as QuestionObject).text : (questionItem as string);
    const questionId = isObject ? (questionItem as QuestionObject).id : `${currentStep.categoryType}-${questionIndex}`;
    const questionType = isObject ? (questionItem as QuestionObject).type : (currentStep.answerType === 'scale' ? 'scale' : 'checkbox');
    const options = isObject ? (questionItem as QuestionObject).options : [];

    // Get current value
    const currentValue = answers.activities[questionId];

    if (questionType === 'scale') {
      const scaleValues = currentStep.scale || [1, 3, 5];
      const val = currentValue as number || 0;
      
      return (
        <div key={questionId} className="bg-slate-50 rounded-xl p-6 transition-all hover:bg-slate-100 border border-transparent hover:border-slate-200">
          <p className="text-slate-800 font-medium mb-4 text-lg">{questionText}</p>
          <div className="flex items-center gap-4 flex-wrap">
            {scaleValues.map((value) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer group select-none">
                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                  val === value 
                    ? 'border-primary-500 bg-primary-500 text-white shadow-md scale-110' 
                    : 'border-slate-300 bg-white group-hover:border-primary-400'
                }`}>
                  {val === value && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                </div>
                <input
                  type="radio"
                  name={questionId}
                  value={value}
                  checked={val === value}
                  onChange={(e) => handleAnswerChange(questionId, parseInt(e.target.value))}
                  className="hidden"
                />
                <span className={`text-base font-medium ${val === value ? 'text-primary-700' : 'text-slate-600'}`}>
                  {value}
                </span>
              </label>
            ))}
          </div>
        </div>
      );
    } else if (questionType === 'radio') {
      const val = currentValue as string || '';
      return (
        <div key={questionId} className="bg-slate-50 rounded-xl p-6 transition-all hover:bg-slate-100 border border-transparent hover:border-slate-200">
          <p className="text-slate-800 font-medium mb-4 text-lg">{questionText}</p>
          <div className="space-y-2">
            {options?.map((opt) => (
              <label key={opt} className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-white/50">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  val === opt
                    ? 'border-primary-500 bg-primary-500' 
                    : 'border-slate-300 bg-white group-hover:border-primary-400'
                }`}>
                  {val === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <input
                  type="radio"
                  name={questionId}
                  value={opt}
                  checked={val === opt}
                  onChange={(e) => handleAnswerChange(questionId, e.target.value)}
                  className="hidden"
                />
                <span className="text-slate-700">{opt}</span>
              </label>
            ))}
          </div>
        </div>
      );
    } else if (questionType === 'text') {
      const val = currentValue as string || '';
      return (
        <div key={questionId} className="bg-slate-50 rounded-xl p-6 transition-all hover:bg-slate-100 border border-transparent hover:border-slate-200">
          <label className="block text-slate-800 font-medium mb-2 text-lg" htmlFor={questionId}>
            {questionText}
          </label>
          <input
            type="text"
            id={questionId}
            value={val}
            onChange={(e) => handleAnswerChange(questionId, e.target.value)}
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="Your answer..."
          />
        </div>
      );
    } else {
      // Checkbox (Default)
      // For string questions, we use the question text as ID (legacy behavior)
      // For object questions, we use the ID
      const storageKey = isObject ? questionId : questionText;
      const isChecked = answers.activities[storageKey] as boolean || false;
      
      return (
        <label 
          key={questionId} 
          className={`flex items-start gap-3 p-3 lg:p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none ${
            isChecked 
              ? 'border-primary-500 bg-primary-50 shadow-sm' 
              : 'border-transparent bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <div className={`mt-1 w-6 h-6 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${
            isChecked ? 'bg-primary-500 border-primary-500' : 'border-slate-300 bg-white'
          }`}>
            {isChecked && (
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <input
            type="checkbox"
            id={questionId}
            checked={isChecked}
            onChange={(e) => handleAnswerChange(storageKey, e.target.checked)}
            className="hidden"
          />
          <span className={`text-sm lg:text-lg leading-snug ${isChecked ? 'text-primary-900 font-medium' : 'text-slate-700'}`}>
            {questionText}
          </span>
        </label>
      );
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 relative" ref={containerRef}>
      {/* Mobile Sidebar Toggle - In Navbar */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-3 left-4 z-50 w-10 h-10 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center hover:bg-primary-200 transition-all"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      {/* Desktop Sidebar Toggle (Open) - Visible when sidebar is closed */}
      {!isDesktopSidebarOpen && (
        <button 
          onClick={() => setIsDesktopSidebarOpen(true)}
          className="hidden lg:flex fixed top-24 left-4 z-30 w-10 h-10 bg-white text-slate-600 rounded-full shadow-md border border-slate-200 items-center justify-center hover:text-primary-600 hover:border-primary-200 transition-all"
          title="Show Sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 lg:top-20 left-0 h-screen lg:h-[calc(100vh-5rem)] bg-white border-r border-slate-200 z-40 overflow-y-auto transition-all duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        ${isDesktopSidebarOpen ? 'lg:translate-x-0 lg:w-80' : 'lg:w-0 lg:overflow-hidden lg:border-r-0'}
      `}>
        <div className="p-6 min-h-full flex flex-col relative">
          {/* Desktop Toggle (Close) */}
          <button 
            onClick={() => setIsDesktopSidebarOpen(false)}
            className="hidden lg:flex absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            title="Hide Sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          </button>

          <h2 className="text-2xl font-bold text-slate-800 mb-2 mt-12 lg:mt-0">{t.progressTitle}</h2>
          <p className="text-slate-500 mb-8 text-sm">
            {t.step} {currentStepIndex + 1} {t.of} {steps.length}
          </p>
          
          <div className="space-y-1 relative flex-1">
            {/* Connecting Line */}
            <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-slate-100 -z-10"></div>
            
            {steps.map((step, index) => {
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;
              
              return (
                <div key={index} className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${isActive ? 'bg-primary-50' : ''}`}>
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all z-10 flex-shrink-0
                    ${isActive 
                      ? 'bg-primary-600 border-primary-600 text-white shadow-lg scale-110' 
                      : isCompleted 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'bg-white border-slate-200 text-slate-400'}
                  `}>
                    {isCompleted ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1 whitespace-nowrap overflow-hidden text-ellipsis">
                    <p className={`font-medium text-sm ${isActive ? 'text-primary-700' : isCompleted ? 'text-slate-600' : 'text-slate-400'}`}>
                      {step.sectionTitle}
                    </p>
                    <p className="text-xs text-slate-400">
                      {getCategoryLabel(step.categoryType, language)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-12 max-w-5xl mx-auto w-full min-h-screen flex flex-col lg:pt-12">
        <div ref={cardRef} className="w-full flex-1 flex flex-col">
          <div className="mb-8 mt-8 lg:mt-0">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              {currentStep.sectionTitle}
            </h1>
            <p className="text-lg text-slate-600 bg-white/50 inline-block px-4 py-2 rounded-lg border border-slate-100">
              {currentStep.answerType === 'scale' ? t.scaleInstruction : t.questionInstruction}
            </p>
          </div>

          <div className="glass-card p-6 md:p-10 mb-8 flex-1">
            <div className="space-y-2 lg:space-y-4">
              {currentStep.questions.map((question, idx) => 
                renderQuestion(question, idx)
              )}
            </div>
          </div>

          <div className="flex justify-between items-center mt-8 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-slate-100">
            <button
              onClick={handlePrevious}
              disabled={currentStepIndex === 0}
              className={`px-6 py-3 rounded-xl font-medium transition-all ${
                currentStepIndex === 0
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'
              }`}
            >
              {t.previousButton}
            </button>
            
            <button
              onClick={handleNext}
              className="btn-primary flex items-center gap-2 px-8"
            >
              {currentStepIndex === steps.length - 1 ? t.finishButton : t.nextButton}
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

const getCategoryLabel = (type: string, language: 'en' | 'fr' = 'en'): string => {
  const labels: { [key: string]: { en: string; fr: string } } = {
    R: { en: 'Realistic', fr: 'Réaliste' },
    I: { en: 'Investigative', fr: 'Investigateur' },
    A: { en: 'Artistic', fr: 'Artistique' },
    S: { en: 'Social', fr: 'Social' },
    E: { en: 'Enterprising', fr: 'Entreprenant' },
    C: { en: 'Conventional', fr: 'Conventionnel' }
  };
  return labels[type]?.[language] || type;
};

export default TestPage;
