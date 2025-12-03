import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { calculateRIASECScores, getTopCategories } from '../utils/scoreCalculator';
import { TestAnswers, RIASECScores, CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from '../types';
import { apiService } from '../services/api';
import { useLanguage } from '../contexts/LanguageContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import gsap from 'gsap';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [scores, setScores] = useState<RIASECScores | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [shareUrl, setShareUrl] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load user data and answers
    const savedUserData = localStorage.getItem('userData');
    const savedAnswers = localStorage.getItem('testAnswers');
    
    if (savedUserData && savedAnswers) {
      const user = JSON.parse(savedUserData);
      const answers: TestAnswers = JSON.parse(savedAnswers);
      
      setUserData(user);
      
      // Calculate scores with language parameter
      const calculatedScores = calculateRIASECScores(answers, language);
      setScores(calculatedScores);
    } else {
      // Redirect to start if no data
      navigate('/');
    }
  }, [navigate, language]);

  // Auto-save results when scores are calculated
  useEffect(() => {
    const autoSave = async () => {
      if (scores && userData && !shareUrl && !isSaving) {
        setIsSaving(true);
        try {
          // Get answers from localStorage
          const savedAnswers = localStorage.getItem('testAnswers');
          const answers = savedAnswers ? JSON.parse(savedAnswers) : { activities: {} };
          
          const result = await apiService.submitResults({
            name: userData.name,
            email: userData.email,
            scores: scores,
            answers: answers,
            consent: userData.consent
          });
          
          if (result.success) {
            setShareUrl(result.shareUrl);
            // Save to localStorage as backup
            localStorage.setItem('resultData', JSON.stringify({
              ...userData,
              scores: scores,
              shareId: result.shareId,
              submittedAt: new Date().toISOString()
            }));
            
            // Clear test data
            localStorage.removeItem('testAnswers');
            localStorage.removeItem('userData');
          }
        } catch (error) {
          console.error('Auto-save failed:', error);
        } finally {
          setIsSaving(false);
        }
      }
    };

    autoSave();
  }, [scores, userData, shareUrl, isSaving]);

  useEffect(() => {
    if (scores && containerRef.current) {
      const tl = gsap.timeline();
      
      // Staggered entrance for main container children
      tl.fromTo(containerRef.current.children,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: "power3.out" }
      );

      // Animate chart scale
      tl.fromTo(".radar-chart-container", 
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" },
        "-=0.4"
      );

      // Animate result cards
      tl.fromTo(".result-card",
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" },
        "-=0.2"
      );
    }
  }, [scores]);

  const exportToPDF = async () => {
    const input = document.getElementById('results-content');
    if (!input) return;

    // Enforce desktop width for PDF generation
    const canvas = await html2canvas(input, {
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: 1200, // Force desktop width
      windowHeight: input.scrollHeight,
      onclone: (documentClone) => {
        // Fix 1: Gradient Text (Numbers on the right)
        // html2canvas doesn't support background-clip: text well.
        // We replace it with a solid color for the export.
        const gradientTexts = documentClone.querySelectorAll('.bg-clip-text');
        gradientTexts.forEach((el) => {
          const element = el as HTMLElement;
          element.style.background = 'none';
          element.style.webkitBackgroundClip = 'initial';
          element.style.backgroundClip = 'initial';
          element.style.color = '#7c3aed'; // Primary-600 color
          element.classList.remove('text-transparent');
        });

        // Fix 2: Centering in Circles (Numbers in circles)
        // Flexbox centering can be off in html2canvas. 
        // We switch to block + line-height for perfect vertical centering.
        const circles = documentClone.querySelectorAll('.rounded-full.flex.items-center.justify-center');
        circles.forEach((el) => {
          const element = el as HTMLElement;
          // w-8 h-8 is 32px
          if (element.classList.contains('w-8') && element.classList.contains('h-8')) {
            element.style.display = 'block';
            element.style.textAlign = 'center';
            element.style.lineHeight = '32px';
            element.style.padding = '0'; // Remove any padding that might interfere
          }
        });
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`holland-test-results-${userData?.name || 'user'}.pdf`);
  };

  const exportToDOC = () => {
    if (!scores || !userData) return;

    const content = `
Holland Test Results

Name: ${userData.name}
Email: ${userData.email}
Date: ${new Date().toLocaleDateString()}

RIASEC Scores:
- Realistic (R): ${scores.R}
- Investigative (I): ${scores.I}
- Artistic (A): ${scores.A}
- Social (S): ${scores.S}
- Enterprising (E): ${scores.E}
- Conventional (C): ${scores.C}

Top Categories:
${getTopCategories(scores, 3).map((cat, index) => 
  `${index + 1}. ${CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}: ${scores[cat as keyof RIASECScores]}`
).join('\n')}

Primary Type: ${CATEGORY_LABELS[getTopCategories(scores, 1)[0] as keyof typeof CATEGORY_LABELS]}
Description: ${CATEGORY_DESCRIPTIONS[getTopCategories(scores, 1)[0] as keyof typeof CATEGORY_DESCRIPTIONS]}

Share Link: ${shareUrl}
    `;

    const blob = new Blob([content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `holland-test-results-${userData.name}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!scores || !userData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Calculating your results...</p>
        </div>
      </div>
    );
  }

  const topCategories = getTopCategories(scores, 3);
  const maxScore = Math.max(...Object.values(scores));

  const chartData = {
    labels: Object.keys(CATEGORY_LABELS).map(key => CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS]),
    datasets: [
      {
        label: 'Your Scores',
        data: [
          scores.R,
          scores.I,
          scores.A,
          scores.S,
          scores.E,
          scores.C
        ],
        backgroundColor: 'rgba(139, 92, 246, 0.2)', // Primary-500 with opacity
        borderColor: 'rgba(124, 58, 237, 1)', // Primary-600
        borderWidth: 2,
        pointBackgroundColor: 'rgba(124, 58, 237, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(124, 58, 237, 1)'
      }
    ]
  };

  const chartOptions = {
    scales: {
      r: {
        beginAtZero: true,
        max: maxScore,
        ticks: {
          stepSize: 1,
          backdropColor: 'transparent',
          font: {
            family: "'DM Sans', sans-serif"
          }
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        pointLabels: {
          font: {
            size: 13,
            family: "'Space Grotesk', sans-serif",
            weight: 'bold' as const
          },
          color: '#475569'
        }
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  };

  // Translations for ResultPage
  const resultTranslations = {
    en: {
      title: "Holland Test Results",
      subtitle: "Based on your responses, we've analyzed your personality type to help you discover your ideal career path.",
      profileTitle: "RIASEC Profile",
      topCategories: "Your Top Categories",
      primaryInsight: "Primary Insight",
      insightPrefix: "You show the strongest interest in",
      insightSuffix: "activities.",
      insightConclusion: "This suggests you thrive in environments that allow you to",
      shareTitle: "Share Your Results",
      shareDesc: "Share this link with others to let them view your Holland Test results.",
      copy: "Copy Link",
      copied: "Copied!",
      exportTitle: "Export Results",
      viewStatus: "View Community Status",
      loading: "Calculating your results..."
    },
    fr: {
      title: "Résultats du Test Holland",
      subtitle: "Basé sur vos réponses, nous avons analysé votre type de personnalité pour vous aider à découvrir votre cheminement de carrière idéal.",
      profileTitle: "Profil RIASEC",
      topCategories: "Vos Meilleures Catégories",
      primaryInsight: "Aperçu Principal",
      insightPrefix: "Vous montrez le plus grand intérêt pour les activités",
      insightSuffix: ".",
      insightConclusion: "Cela suggère que vous vous épanouissez dans des environnements qui vous permettent de",
      shareTitle: "Partagez Vos Résultats",
      shareDesc: "Partagez ce lien avec d'autres pour leur permettre de voir vos résultats du test Holland.",
      copy: "Copier le lien",
      copied: "Copié !",
      exportTitle: "Exporter les Résultats",
      viewStatus: "Voir le Statut de la Communauté",
      loading: "Calcul de vos résultats..."
    }
  };

  const rt = resultTranslations[language];

  // Helper for category labels
  const getTranslatedCategoryLabel = (cat: string) => {
    const labels: { [key: string]: { en: string; fr: string } } = {
      R: { en: 'Realistic', fr: 'Réaliste' },
      I: { en: 'Investigative', fr: 'Investigateur' },
      A: { en: 'Artistic', fr: 'Artistique' },
      S: { en: 'Social', fr: 'Social' },
      E: { en: 'Enterprising', fr: 'Entreprenant' },
      C: { en: 'Conventional', fr: 'Conventionnel' }
    };
    return labels[cat]?.[language] || cat;
  };

  // Helper for category descriptions
  const getTranslatedDescription = (cat: string) => {
    const descriptions: { [key: string]: { en: string; fr: string } } = {
      R: { 
        en: CATEGORY_DESCRIPTIONS.R, 
        fr: "Les personnes réalistes aiment travailler avec des objets, des outils, des machines et des animaux. Elles préfèrent les activités physiques et le travail en plein air." 
      },
      I: { 
        en: CATEGORY_DESCRIPTIONS.I, 
        fr: "Les personnes investigatrices aiment observer, apprendre, analyser et résoudre des problèmes. Elles préfèrent travailler avec des idées plutôt qu'avec des personnes ou des choses." 
      },
      A: { 
        en: CATEGORY_DESCRIPTIONS.A, 
        fr: "Les personnes artistiques aiment créer, concevoir et s'exprimer. Elles préfèrent les environnements non structurés où elles peuvent utiliser leur imagination." 
      },
      S: { 
        en: CATEGORY_DESCRIPTIONS.S, 
        fr: "Les personnes sociales aiment aider, enseigner et soigner les autres. Elles préfèrent travailler avec des gens plutôt qu'avec des objets ou des données." 
      },
      E: { 
        en: CATEGORY_DESCRIPTIONS.E, 
        fr: "Les personnes entreprenantes aiment diriger, persuader et vendre. Elles préfèrent travailler avec des gens et des idées pour atteindre des objectifs organisationnels ou économiques." 
      },
      C: { 
        en: CATEGORY_DESCRIPTIONS.C, 
        fr: "Les personnes conventionnelles aiment travailler avec des données, des chiffres et des détails. Elles préfèrent les environnements structurés et les tâches claires." 
      }
    };
    return descriptions[cat]?.[language] || CATEGORY_DESCRIPTIONS[cat as keyof typeof CATEGORY_DESCRIPTIONS];
  };

  return (
    <div className="min-h-screen py-12 px-4" ref={containerRef}>
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600 tracking-tight">
            {rt.title}
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            {rt.subtitle}
          </p>
        </div>

        <div id="results-content" ref={resultsRef}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Radar Chart */}
            <div className="glass-card p-6 md:p-8 flex flex-col items-center justify-center radar-chart-container">
              <h2 className="text-2xl font-bold text-slate-800 mb-8 self-start">{rt.profileTitle}</h2>
              <div className="w-full max-w-md aspect-square relative">
                <Radar data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Results Summary */}
            <div className="glass-card p-6 md:p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-8">{rt.topCategories}</h2>
              
              <div className="space-y-6">
                {topCategories.map((category, index) => (
                  <div key={category} className="result-card bg-white rounded-xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm
                          ${index === 0 ? 'bg-primary-500' : index === 1 ? 'bg-secondary-500' : 'bg-slate-400'}
                        `}>
                          {index + 1}
                        </div>
                        <h3 className="text-xl font-bold text-slate-800">
                          {getTranslatedCategoryLabel(category)}
                        </h3>
                      </div>
                      <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
                        {scores[category as keyof RIASECScores]}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed pl-11">
                      {getTranslatedDescription(category)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-6 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl border border-primary-100 result-card">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm text-2xl">💡</div>
                  <div>
                    <h3 className="font-bold text-primary-900 mb-2 text-lg">{rt.primaryInsight}</h3>
                    <p className="text-primary-800 leading-relaxed">
                      {rt.insightPrefix} <strong>{getTranslatedCategoryLabel(topCategories[0])}</strong> {rt.insightSuffix}
                      {rt.insightConclusion} {getTranslatedDescription(topCategories[0]).toLowerCase().split('.')[0]}.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shareable Link & Socials */}
        {shareUrl && (
          <div className="mt-8 glass-card p-6 md:p-8 text-center">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">{rt.shareTitle}</h3>
            <p className="text-slate-600 mb-6">{rt.shareDesc}</p>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 max-w-2xl mx-auto">
              <div className="flex-1 w-full flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 pl-4">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 bg-transparent text-slate-600 focus:outline-none text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    // Could add toast notification here
                  }}
                  className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors text-sm font-medium"
                >
                  {rt.copy}
                </button>
              </div>
              
              <div className="flex items-center gap-3">
                <a
                  href={`https://twitter.com/intent/tweet?text=I%20just%20discovered%20my%20personality%20type%20with%20the%20Holland%20Test!%20Check%20it%20out:&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-[#1DA1F2] text-white rounded-xl hover:opacity-90 transition-opacity"
                  title="Share on Twitter"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-[#4267B2] text-white rounded-xl hover:opacity-90 transition-opacity"
                  title="Share on Facebook"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-[#0077b5] text-white rounded-xl hover:opacity-90 transition-opacity"
                  title="Share on LinkedIn"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Export Options */}
        <div className="mt-8 glass-card p-6 md:p-8">
          <h3 className="text-xl font-bold text-slate-800 mb-6">{rt.exportTitle}</h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={exportToPDF}
              className="px-6 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all shadow-lg hover:shadow-red-500/30 font-medium flex items-center gap-2 hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export to PDF
            </button>
            <button
              onClick={exportToDOC}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-600/30 font-medium flex items-center gap-2 hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export to DOC
            </button>
            <Link
              to="/status"
              className="px-6 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-all shadow-lg hover:shadow-slate-800/30 font-medium flex items-center gap-2 hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              {rt.viewStatus}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;

