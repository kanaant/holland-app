import React, { useState, useEffect, useRef } from 'react';
import { apiService, StatusResponse } from '../services/api';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  BarElement,
  LinearScale,
  Title
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import gsap from 'gsap';
import { useLanguage } from '../contexts/LanguageContext';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  BarElement,
  LinearScale,
  Title
);

const StatusPage: React.FC = () => {
  const { language } = useLanguage();
  const [data, setData] = useState<StatusResponse['stats'] | null>(null);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await apiService.getStatus();
        if (response.success) {
          setData(response.stats);
        } else {
          setError('Failed to load data');
        }
      } catch (error) {
        console.error('Failed to load status data:', error);
        setError('Failed to connect to server');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!loading && data && containerRef.current) {
      gsap.fromTo(containerRef.current.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading, data]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center border border-gray-100">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  // Translations
  const t = {
    en: {
      title: "Community Pulse",
      subtitle: "Real-time insights from the Holland Test community",
      totalAssessments: "Total Assessments",
      mostCommon: "Most Common Type",
      todayActivity: "Today's Activity",
      distTitle: "Personality Distribution",
      pairsTitle: "Frequent Combinations",
      trendTitle: "Activity Trends (Last 7 Days)",
      recentTitle: "Recent Community Activity",
      tableUser: "User",
      tableType: "Primary Type",
      tableTime: "Time",
      anonymous: "Anonymous",
      combinations: "Common Combinations",
      daily: "Daily Submissions"
    },
    fr: {
      title: "Pouls de la Communauté",
      subtitle: "Aperçus en temps réel de la communauté du Test Holland",
      totalAssessments: "Total des Évaluations",
      mostCommon: "Type le Plus Courant",
      todayActivity: "Activité d'Aujourd'hui",
      distTitle: "Répartition des Personnalités",
      pairsTitle: "Combinaisons Fréquentes",
      trendTitle: "Tendances d'Activité (7 Derniers Jours)",
      recentTitle: "Activité Récente de la Communauté",
      tableUser: "Utilisateur",
      tableType: "Type Principal",
      tableTime: "Heure",
      anonymous: "Anonyme",
      combinations: "Combinaisons Courantes",
      daily: "Soumissions Quotidiennes"
    }
  }[language];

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

  // Chart Data Configurations
  const doughnutData = {
    labels: Object.keys(data.typeDistribution).map(k => getTranslatedCategoryLabel(k)),
    datasets: [{
      data: Object.values(data.typeDistribution),
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)',
        'rgba(75, 192, 192, 0.8)',
        'rgba(153, 102, 255, 0.8)',
        'rgba(255, 159, 64, 0.8)',
      ],
      borderWidth: 1,
    }],
  };

  const barData = {
    labels: data.commonPairs.map(p => p.pair),
    datasets: [{
      label: t.combinations,
      data: data.commonPairs.map(p => p.count),
      backgroundColor: 'rgba(54, 162, 235, 0.6)',
      borderRadius: 4,
    }],
  };

  const lineData = {
    labels: data.dailyActivity.map(d => new Date(d.date + 'T00:00:00').toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')),
    datasets: [{
      label: t.daily,
      data: data.dailyActivity.map(d => d.count),
      borderColor: 'rgb(75, 192, 192)',
      tension: 0.4,
      fill: true,
      backgroundColor: 'rgba(75, 192, 192, 0.2)',
    }],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div ref={containerRef} className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{t.title}</h1>
          <p className="text-xl text-gray-600">{t.subtitle}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <h3 className="text-gray-500 font-medium mb-2">{t.totalAssessments}</h3>
            <p className="text-4xl font-bold text-gray-900">{data.totalUsers}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <h3 className="text-gray-500 font-medium mb-2">{t.mostCommon}</h3>
            <p className="text-4xl font-bold text-blue-600">
              {getTranslatedCategoryLabel(Object.entries(data.typeDistribution).sort(([,a], [,b]) => b-a)[0][0])}
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <h3 className="text-gray-500 font-medium mb-2">{t.todayActivity}</h3>
            <p className="text-4xl font-bold text-green-600">
              {data.dailyActivity.find(d => new Date(d.date + 'T00:00:00').toDateString() === new Date().toDateString())?.count || 0}
            </p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Type Distribution */}
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{t.distTitle}</h2>
            <div className="h-64 flex justify-center">
              <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>

          {/* Common Pairs */}
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{t.pairsTitle}</h2>
            <div className="h-64">
              <Bar data={barData} options={{ maintainAspectRatio: false, indexAxis: 'y' as const }} />
            </div>
          </div>

          {/* Activity Trend */}
          <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100 lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{t.trendTitle}</h2>
            <div className="h-64">
              <Line data={lineData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">{t.recentTitle}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600">{t.tableUser}</th>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600">{t.tableType}</th>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-gray-600">{t.tableTime}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recentSubmissions.map((sub, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-8 py-4">
                      <span className={`font-medium ${sub.isAnonymous ? 'blur-[4px] select-none opacity-50' : 'text-gray-900'}`}>
                        {sub.name}
                      </span>
                      {sub.isAnonymous && <span className="ml-2 text-xs text-gray-400">({t.anonymous})</span>}
                    </td>
                    <td className="px-8 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getTranslatedCategoryLabel(sub.topCategory)}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-sm text-gray-500">
                      {new Date(sub.submittedAt).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')} {new Date(sub.submittedAt).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPage;
