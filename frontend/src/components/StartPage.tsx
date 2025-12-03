import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { translations } from '../data/translations';
import gsap from 'gsap';
import MainImage from '../assets/images/MainImage.png';

const StartPage: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    consent: false
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Get current translations
  const t = translations[language];

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Mobile Animation (Preserve existing)
      mm.add("(max-width: 1023px)", () => {
        const tl = gsap.timeline();
        
        tl.fromTo(containerRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
        )
        .fromTo(formRef.current,
          { opacity: 0, y: -1000 }, // Start off-screen
          { opacity: 1, y: 0, duration: 1.5, ease: "bounce.out" },
          "-=0.2"
        );
      });

      // Desktop Animation (New Side-by-Side)
      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline();

        // Image/Text from Left
        tl.fromTo(containerRef.current,
          { opacity: 0, x: -100 },
          { opacity: 1, x: 0, duration: 1, ease: "power3.out" }
        )
        // Form from Right
        .fromTo(formRef.current,
          { opacity: 0, x: 100 },
          { opacity: 1, x: 0, duration: 1, ease: "power3.out" },
          "-=0.8"
        );
      });
    });

    return () => ctx.revert();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (name !== 'consent' && errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const validateForm = () => {
    const newErrors: { name?: string; email?: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = t.nameRequired;
    }

    if (!formData.email.trim()) {
      newErrors.email = t.emailRequired;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t.invalidEmail;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      // Save user data to localStorage
      localStorage.setItem('userData', JSON.stringify({
        name: formData.name,
        email: formData.email,
        consent: formData.consent,
        language: language,
        submittedAt: new Date().toISOString()
      }));
      
      // Navigate to test page
      navigate('/test');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen p-6 relative overflow-hidden lg:gap-16 lg:px-20">
      {/* Background/Main Content Layer (Left on Desktop) */}
      <div ref={containerRef} className="text-center lg:text-left mb-8 lg:mb-0 max-w-4xl mx-auto lg:mx-0 z-0 lg:w-1/2 lg:flex lg:flex-col lg:items-start">
        <div className="mb-6 relative inline-block lg:w-full">
          <div className="absolute inset-0 bg-primary-500/20 blur-3xl rounded-full transform scale-110"></div>
          <img 
            src={MainImage} 
            alt="Holland Test Illustration" 
            className="relative z-10 w-full max-w-md mx-auto lg:mx-0 drop-shadow-2xl rounded-2xl"
          />
        </div>
        
        <p className="text-xl md:text-2xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium">
          {t.subtitle}
        </p>
      </div>

      {/* Overlay Form Layer (Right on Desktop) */}
      <div ref={formRef} className="w-full max-w-md z-10 -mt-32 md:-mt-12 lg:mt-0 lg:w-1/2 lg:flex lg:justify-end">
        <div className="glass-card p-8 md:p-10 border-t-4 border-t-primary-500 bg-white/10 backdrop-blur-md border border-white/20 shadow-xl w-full">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">
                {t.fullNameLabel}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`input-field bg-white/50 focus:bg-white ${
                  errors.name ? 'border-red-500 focus:ring-red-200' : ''
                }`}
                placeholder={t.fullNamePlaceholder}
              />
              {errors.name && (
                <p className="mt-2 text-sm text-red-500 flex items-center gap-1 font-medium">
                  <span className="w-1 h-1 rounded-full bg-red-500"></span>
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-800 mb-2 uppercase tracking-wide">
                {t.emailLabel}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`input-field bg-white/50 focus:bg-white ${
                  errors.email ? 'border-red-500 focus:ring-red-200' : ''
                }`}
                placeholder={t.emailPlaceholder}
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-500 flex items-center gap-1 font-medium">
                  <span className="w-1 h-1 rounded-full bg-red-500"></span>
                  {errors.email}
                </p>
              )}
            </div>

            <div className="flex items-start gap-3">
              <div className="flex items-center h-5">
                <input
                  id="consent"
                  name="consent"
                  type="checkbox"
                  checked={formData.consent}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                />
              </div>
              <label htmlFor="consent" className="text-sm text-slate-700">
                {t.consent}
              </label>
            </div>

            <button
              type="submit"
              className="w-full btn-primary text-lg mt-4 group relative overflow-hidden shadow-lg"
            >
              <span className="relative z-10">{t.startButton}</span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-secondary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </form>

          <div className="mt-8 text-center space-y-2">
            <p className="text-sm text-slate-600 flex items-center justify-center gap-2 font-medium">
              <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {t.assessmentTime}
            </p>
            <p className="text-xs text-slate-500">
              {t.localSave}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartPage;
