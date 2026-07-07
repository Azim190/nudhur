'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import MashrabiyaGrid from '@/components/MashrabiyaGrid';
import { ShieldAlert, Globe } from 'lucide-react';

export default function Home() {
  const { t, locale, toggleLanguage } = useLanguage();

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-brand-alabaster p-6 overflow-hidden">
      <MashrabiyaGrid />

      {/* Language Switcher */}
      <button
        onClick={toggleLanguage}
        className="absolute top-6 right-6 flex items-center gap-2 border border-brand-teal/20 px-4 py-2 text-sm font-semibold rounded-none bg-white/50 text-brand-teal hover:border-brand-gold hover:text-brand-gold transition-all duration-300 z-50"
      >
        <Globe className="w-4 h-4" />
        {locale === 'ar' ? 'English' : 'العربية'}
      </button>

      {/* Main Luxury Frame */}
      <div className="relative w-full max-w-4xl border-2 border-brand-teal/30 p-8 md:p-16 bg-white/70 backdrop-blur-md shadow-2xl flex flex-col justify-between items-center text-center animate-reveal">
        {/* Asymmetrical gold corners */}
        <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-brand-gold"></div>
        <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-brand-gold"></div>

        <div className="mb-8">
          <div className="mx-auto w-16 h-16 border-2 border-brand-gold flex items-center justify-center bg-brand-teal text-brand-gold mb-6 rotate-45 hover:rotate-90 transition-all duration-500">
            <ShieldAlert className="w-8 h-8 -rotate-45" />
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-brand-teal tracking-wide leading-tight mb-4">
            {t('title')}
          </h1>
          <p className="text-lg font-sans text-brand-teal/80 max-w-xl mx-auto uppercase tracking-widest font-semibold border-b border-brand-gold/30 pb-4">
            {t('subtitle')}
          </p>
          <p className="text-sm font-sans text-brand-gold tracking-widest uppercase font-semibold mt-4">
            {t('office_name')}
          </p>
        </div>

        <div className="w-full max-w-sm">
          <Link
            href="/login"
            className="group relative block w-full text-center border-2 border-brand-teal py-4 font-semibold text-lg uppercase tracking-wider bg-brand-teal text-brand-alabaster hover:bg-brand-gold hover:border-brand-gold transition-all duration-300 rounded-none shadow-lg overflow-hidden"
          >
            <span className="relative z-10">{t('login_btn')}</span>
            <div className="absolute top-0 left-0 w-full h-full bg-brand-gold transform scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-0"></div>
          </Link>
        </div>

        <div className="mt-12 text-[10px] tracking-widest uppercase text-brand-teal/40">
          Mumtaz Pro Consulting © 2026. All Rights Reserved.
        </div>
      </div>
    </main>
  );
}
