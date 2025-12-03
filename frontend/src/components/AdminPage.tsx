import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import { apiService, AnalyticsResponse } from '../services/api';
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
import { Radar, Bar } from 'react-chartjs-2';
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

const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [data, setData] = useState<AnalyticsResponse['analytics'] | null>(null);
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        const response = await apiService.getAnalytics();
        if (response.success) {
          setData(response.analytics);
        }
      } catch (error) {
        console.error('Failed to load admin data:', error);
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          localStorage.removeItem('adminToken');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  useEffect(() => {
    if (!loading && data && containerRef.current) {
      gsap.fromTo(containerRef.current.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading, data]);

  const handleDelete = async (shareId: string) => {
    if (window.confirm('Are you sure you want to delete this submission? This action cannot be undone.')) {
      try {
        const response = await apiService.deleteSubmission(shareId);
        if (response.success) {
          // Refresh data
          const newData = await apiService.getAnalytics();
          if (newData.success) {
            setData(newData.analytics);
          }
        }
      } catch (error) {
        console.error('Failed to delete submission:', error);
        alert('Failed to delete submission');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data) return null;

  // Translations
  const t = {
    en: {
      title: "Admin Dashboard",
      subtitle: "Manage submissions and view analytics",
      logout: "Logout",
      totalUsers: "Total Users",
      avgProfile: "Average Profile",
      catDist: "Category Distribution",
      recent: "Recent Submissions",
      name: "Name",
      email: "Email",
      topCat: "Top Category",
      date: "Date",
      actions: "Actions",
      avgScores: "Average Scores",
      topCats: "Top Categories"
    },
    fr: {
      title: "Tableau de Bord Admin",
      subtitle: "Gérer les soumissions et voir les analyses",
      logout: "Déconnexion",
      totalUsers: "Utilisateurs Totaux",
      avgProfile: "Profil Moyen",
      catDist: "Répartition des Catégories",
      recent: "Soumissions Récentes",
      name: "Nom",
      email: "Email",
      topCat: "Catégorie Principale",
      date: "Date",
      actions: "Actions",
      avgScores: "Scores Moyens",
      topCats: "Meilleures Catégories"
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

  const radarData = {
    labels: Object.keys(data.averageScores).map(k => getTranslatedCategoryLabel(k)),
    datasets: [{
      label: t.avgScores,
      data: Object.values(data.averageScores),
      backgroundColor: 'rgba(54, 162, 235, 0.2)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 2,
    }],
  };

  const barData = {
    labels: Object.keys(data.topCategories).map(k => getTranslatedCategoryLabel(k)),
    datasets: [{
      label: t.topCats,
      data: Object.values(data.topCategories),
      backgroundColor: 'rgba(75, 192, 192, 0.6)',
      borderRadius: 4,
    }],
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div ref={containerRef} className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t.title}</h1>
            <p className="text-gray-600">{t.subtitle}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            {t.logout}
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-gray-500 text-sm font-medium mb-2">{t.totalUsers}</h3>
            <p className="text-3xl font-bold text-gray-900">{data.totalUsers}</p>
          </div>
          {/* Add more stats as needed */}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">{t.avgProfile}</h2>
            <div className="h-64 flex justify-center">
              <Radar data={radarData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4">{t.catDist}</h2>
            <div className="h-64">
              <Bar data={barData} options={{ maintainAspectRatio: false }} />
            </div>
          </div>
        </div>

        {/* Submissions Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900">{t.recent}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t.name}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t.email}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t.topCat}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t.date}</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.recentSubmissions.map((sub) => (
                  <tr 
                    key={sub.share_id} 
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/profile/${sub.share_id}`)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{sub.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{sub.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {getTranslatedCategoryLabel(sub.topCategory)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(sub.submitted_at).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(sub.share_id);
                        }}
                        className="text-red-600 hover:text-red-900 transition-colors"
                        title="Delete Submission"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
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

export default AdminPage;
