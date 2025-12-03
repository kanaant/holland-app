import React from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { language, setLanguage } = useLanguage();
  const location = useLocation();
  const isTestPage = location.pathname.startsWith('/test');

  return (
    <div className="min-h-screen bg-slate-50 relative font-sans text-slate-800">
      {/* Background Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-200/20 rounded-full blur-[100px] animate-fade-in"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary-200/20 rounded-full blur-[100px] animate-fade-in" style={{ animationDelay: '0.5s' }}></div>
      </div>

      {/* Mobile Navbar */}
      <nav className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 flex items-center justify-between px-4 shadow-sm">
        <div className={`flex items-center gap-2 ${isTestPage ? 'pl-12' : ''}`}>
          <img src="/logo.svg" alt="Holland Test Logo" className="w-8 h-8" />
          <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">Holland Test</span>
        </div>
        <button
          onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 active:scale-95 transition-all"
        >
          <div className="w-6 h-6 rounded-full overflow-hidden shadow-sm relative">
            {language === 'en' ? (
              <svg viewBox="0 0 64 64" className="w-full h-full object-cover">
                <path d="M0 0h64v64H0z" fill="#f0f0f0"/>
                <path d="M64 32c0-17.673-14.327-32-32-32-8.837 0-16.837 3.582-22.627 9.373L64 54.627V32z" fill="#00247d"/>
                <path d="M9.373 9.373C3.582 15.163 0 23.163 0 32c0 17.673 14.327 32 32 32 8.837 0 16.837-3.582 22.627-9.373L9.373 9.373z" fill="#00247d"/>
                <path d="M64 32H0m32 32V0m0 0l32 32m-32 0L0 0m0 64l32-32m0 0l32 32" stroke="#cf142b" strokeWidth="6"/>
                <path d="M64 32H0m32 32V0" stroke="#fff" strokeWidth="10"/>
                <path d="M32 32L64 0M0 64l32-32M0 0l32 32m0 0l32 32" stroke="#fff" strokeWidth="6"/>
                <path d="M32 32L64 0M0 64l32-32M0 0l32 32m0 0l32 32" stroke="#cf142b" strokeWidth="4"/>
                <path d="M64 32H0m32 32V0" stroke="#cf142b" strokeWidth="6"/>
              </svg>
            ) : (
              <svg viewBox="0 0 64 64" className="w-full h-full object-cover">
                <path d="M0 0h64v64H0z" fill="#f0f0f0"/>
                <path d="M0 0h21.333v64H0z" fill="#002395"/>
                <path d="M21.333 0h21.334v64H21.333z" fill="#fff"/>
                <path d="M42.667 0h21.333v64H42.667z" fill="#ed2939"/>
              </svg>
            )}
          </div>
          <span className="font-bold text-sm text-slate-700">
            {language === 'en' ? 'EN' : 'FR'}
          </span>
        </button>
      </nav>

      {/* Desktop Navbar */}
      <nav className="hidden lg:flex fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 items-center justify-between px-8 shadow-sm animate-slide-down">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Holland Test Logo" className="w-10 h-10" />
          <span className="font-bold text-2xl bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">Holland Test</span>
        </div>
        
        <button
          onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
          className="flex items-center gap-3 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-slate-200 hover:scale-105 transition-all duration-300 group"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden shadow-sm relative">
            {language === 'en' ? (
              <svg viewBox="0 0 64 64" className="w-full h-full object-cover">
                <path d="M0 0h64v64H0z" fill="#f0f0f0"/>
                <path d="M64 32c0-17.673-14.327-32-32-32-8.837 0-16.837 3.582-22.627 9.373L64 54.627V32z" fill="#00247d"/>
                <path d="M9.373 9.373C3.582 15.163 0 23.163 0 32c0 17.673 14.327 32 32 32 8.837 0 16.837-3.582 22.627-9.373L9.373 9.373z" fill="#00247d"/>
                <path d="M64 32H0m32 32V0m0 0l32 32m-32 0L0 0m0 64l32-32m0 0l32 32" stroke="#cf142b" strokeWidth="6"/>
                <path d="M64 32H0m32 32V0" stroke="#fff" strokeWidth="10"/>
                <path d="M32 32L64 0M0 64l32-32M0 0l32 32m0 0l32 32" stroke="#fff" strokeWidth="6"/>
                <path d="M32 32L64 0M0 64l32-32M0 0l32 32m0 0l32 32" stroke="#cf142b" strokeWidth="4"/>
                <path d="M64 32H0m32 32V0" stroke="#cf142b" strokeWidth="6"/>
              </svg>
            ) : (
              <svg viewBox="0 0 64 64" className="w-full h-full object-cover">
                <path d="M0 0h64v64H0z" fill="#f0f0f0"/>
                <path d="M0 0h21.333v64H0z" fill="#002395"/>
                <path d="M21.333 0h21.334v64H21.333z" fill="#fff"/>
                <path d="M42.667 0h21.333v64H42.667z" fill="#ed2939"/>
              </svg>
            )}
          </div>
          <span className="font-bold text-slate-700 group-hover:text-primary-600 transition-colors">
            {language === 'en' ? 'English' : 'Français'}
          </span>
        </button>
      </nav>

      {/* Main Content */}
      <main className="min-h-screen flex flex-col pt-16 lg:pt-20">
        {children}
      </main>
    </div>
  );
};

export default Layout;
