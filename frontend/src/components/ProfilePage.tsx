import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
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
import { getTopCategories } from '../utils/scoreCalculator';
import { RIASECScores, CATEGORY_LABELS, CATEGORY_DESCRIPTIONS } from '../types';
import { apiService } from '../services/api';
import gsap from 'gsap';
import { useLanguage } from '../contexts/LanguageContext';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface ProfileData {
  name: string;
  email: string;
  scores: RIASECScores;
  shareId: string;
  submittedAt: string;
}

const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguage();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Translations for ProfilePage
  const profileTranslations = {
    en: {
      title: "Holland Test Results",
      subtitleSuffix: "'s RIASEC Assessment Results",
      completedOn: "Completed on",
      profileTitle: "RIASEC Profile",
      topCategories: "Top Categories",
      primaryInsight: "Primary Insight",
      insightPrefix: "shows the strongest interest in",
      insightSuffix: "activities.",
      insightConclusion: "This suggests they thrive in environments that allow them to",
      detailedScores: "Detailed Scores",
      takeAssessment: "Take Your Own Assessment",
      viewStatus: "View Community Status",
      loading: "Loading profile...",
      notFoundTitle: "Profile Not Found",
      notFoundDesc: "The profile you're looking for doesn't exist or has been removed.",
      takeAssessmentButton: "Take the Assessment"
    },
    fr: {
      title: "Résultats du Test Holland",
      subtitleSuffix: " - Résultats de l'évaluation RIASEC",
      completedOn: "Complété le",
      profileTitle: "Profil RIASEC",
      topCategories: "Meilleures Catégories",
      primaryInsight: "Aperçu Principal",
      insightPrefix: "montre le plus grand intérêt pour les activités",
      insightSuffix: ".",
      insightConclusion: "Cela suggère qu'ils s'épanouissent dans des environnements qui leur permettent de",
      detailedScores: "Scores Détaillés",
      takeAssessment: "Passez Votre Propre Évaluation",
      viewStatus: "Voir le Statut de la Communauté",
      loading: "Chargement du profil...",
      notFoundTitle: "Profil Introuvable",
      notFoundDesc: "Le profil que vous recherchez n'existe pas ou a été supprimé.",
      takeAssessmentButton: "Passer l'évaluation"
    }
  };

  const pt = profileTranslations[language];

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

  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Try to fetch from backend first
        const response = await apiService.getProfile(id!);
        if (response.success) {
          setProfileData({
            name: response.user.name,
            email: response.user.email,
            scores: response.user.scores,
            shareId: response.user.share_id,
            submittedAt: response.user.submitted_at
          });
        } else {
          setError('Profile not found');
        }
      } catch (error) {
        // Fallback to localStorage
        const savedResult = localStorage.getItem('resultData');
        
        if (savedResult) {
          const data = JSON.parse(savedResult);
          if (data.shareId === id) {
            setProfileData(data);
          } else {
            setError('Profile not found');
          }
        } else {
          setError('Profile not found');
        }
      }
      
      setLoading(false);
    };

    loadProfile();
  }, [id]);

  useEffect(() => {
    if (!loading && profileData && containerRef.current) {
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
  }, [loading, profileData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">{pt.loading}</p>
        </div>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-4">{pt.notFoundTitle}</h1>
          <p className="text-slate-600 mb-6">{pt.notFoundDesc}</p>
          <Link 
            to="/"
            className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all font-medium"
          >
            {pt.takeAssessmentButton}
          </Link>
        </div>
      </div>
    );
  }

  const topCategories = getTopCategories(profileData.scores, 3);
  const maxScore = Math.max(...Object.values(profileData.scores));

  const chartData = {
    labels: Object.keys(CATEGORY_LABELS).map(key => CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS]),
    datasets: [
      {
        label: 'Scores',
        data: [
          profileData.scores.R,
          profileData.scores.I,
          profileData.scores.A,
          profileData.scores.S,
          profileData.scores.E,
          profileData.scores.C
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

  return (
    <div className="min-h-screen py-12 px-4" ref={containerRef}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600 tracking-tight">
            {pt.title}
          </h1>
          <p className="text-xl text-slate-800 font-medium mb-2">
            {profileData.name}{pt.subtitleSuffix}
          </p>
          <p className="text-sm text-slate-500">
            {pt.completedOn} {new Date(profileData.submittedAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Radar Chart */}
          <div className="glass-card p-6 md:p-8 flex flex-col items-center justify-center radar-chart-container">
            <h2 className="text-2xl font-bold text-slate-800 mb-8 self-start">{pt.profileTitle}</h2>
            <div className="w-full max-w-md aspect-square relative">
              <Radar data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Results Summary */}
          <div className="glass-card p-6 md:p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-8">{pt.topCategories}</h2>
            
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
                      {profileData.scores[category as keyof RIASECScores]}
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
                  <h3 className="font-bold text-primary-900 mb-2 text-lg">{pt.primaryInsight}</h3>
                  <p className="text-primary-800 leading-relaxed">
                    {profileData.name} {pt.insightPrefix} <strong>{getTranslatedCategoryLabel(topCategories[0])}</strong> {pt.insightSuffix}
                    {pt.insightConclusion} {getTranslatedDescription(topCategories[0]).toLowerCase().split('.')[0]}.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Scores */}
        <div className="mt-8 glass-card p-6 md:p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">{pt.detailedScores}</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(profileData.scores).map(([category, score]) => (
              <div key={category} className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100 hover:shadow-md transition-all">
                <h3 className="text-lg font-bold text-slate-800 mb-2">
                  {getTranslatedCategoryLabel(category)}
                </h3>
                <div className="text-3xl font-bold text-primary-600 mb-2">{score}</div>
                <p className="text-xs text-slate-500">
                  {getTranslatedDescription(category)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-12 text-center">
          <Link 
            to="/"
            className="inline-block px-8 py-4 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all font-bold text-lg mr-4"
          >
            {pt.takeAssessment}
          </Link>
          <Link 
            to="/status"
            className="inline-block px-8 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-all font-bold text-lg"
          >
            {pt.viewStatus}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
