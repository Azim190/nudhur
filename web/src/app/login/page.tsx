'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import MashrabiyaGrid from '@/components/MashrabiyaGrid';
import { ShieldCheck, Lock, Mail, ChevronRight, RefreshCw } from 'lucide-react';
import { API_URL } from '@/config';

export default function Login() {
  const { t, locale, dir } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  
  // Authentication states
  const [requires2FA, setRequires2FA] = useState(false);
  const [otpToken, setOtpToken] = useState('');
  const [mockOtp, setMockOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Invalid email or password');
      }

      if (data.requires2FA) {
        setRequires2FA(true);
        setOtpToken(data.otpToken);
        setMockOtp(data.mockOtp); // Provide OTP directly in sandbox
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/auth/verify-2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otpToken, code: otpCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Verification failed');
      }

      // Store tokens in localStorage
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      localStorage.setItem('user', JSON.stringify(data.user));

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-brand-alabaster p-6 overflow-hidden">
      <MashrabiyaGrid />

      <div className="relative w-full max-w-md border border-brand-teal/20 p-8 bg-white/80 backdrop-blur-md shadow-2xl animate-reveal">
        {/* Editorial border decor */}
        <div className="absolute top-0 left-0 w-2 h-full bg-brand-teal"></div>
        <div className="absolute top-0 right-0 w-2 h-full bg-brand-gold"></div>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-display font-bold text-brand-teal">
            {requires2FA ? 'Verification' : t('login')}
          </h2>
          <p className="text-xs font-sans text-brand-gold tracking-wider uppercase font-semibold mt-1">
            {t('subtitle')}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-xs border border-red-200 p-3 mb-6 font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-red-600 rounded-full"></span>
            {error}
          </div>
        )}

        {!requires2FA ? (
          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-brand-teal uppercase tracking-widest mb-2">
                {t('email')}
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@mumtazpro.com"
                  className={`w-full bg-brand-alabaster/40 border border-brand-teal/20 py-3 text-sm focus:outline-none focus:border-brand-teal focus:bg-white text-brand-teal transition-all duration-300 ${
                    dir === 'rtl' ? 'pl-10 pr-4' : 'pr-10 pl-4'
                  }`}
                />
                <Mail className={`absolute top-3 w-4 h-4 text-brand-teal/40 ${
                  dir === 'rtl' ? 'left-3' : 'right-3'
                }`} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-teal uppercase tracking-widest mb-2">
                {t('password')}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className={`w-full bg-brand-alabaster/40 border border-brand-teal/20 py-3 text-sm focus:outline-none focus:border-brand-teal focus:bg-white text-brand-teal transition-all duration-300 ${
                    dir === 'rtl' ? 'pl-10 pr-4' : 'pr-10 pl-4'
                  }`}
                />
                <Lock className={`absolute top-3 w-4 h-4 text-brand-teal/40 ${
                  dir === 'rtl' ? 'left-3' : 'right-3'
                }`} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 border-2 border-brand-teal py-3 text-sm font-semibold tracking-wider bg-brand-teal text-brand-alabaster hover:bg-brand-gold hover:border-brand-gold transition-all duration-300"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : t('login_btn')}
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="space-y-6">
            <div className="bg-brand-gold/10 border border-brand-gold/20 p-4 mb-4 text-center">
              <p className="text-xs text-brand-teal font-medium">
                Enter the 6-digit OTP code sent to your alerts gateway.
              </p>
              <p className="text-lg font-bold text-brand-gold mt-2 tracking-widest">
                OTP Code: {mockOtp}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-teal uppercase tracking-widest mb-2">
                One-Time Password (2FA OTP)
              </label>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                maxLength={6}
                required
                placeholder="000000"
                className="w-full bg-brand-alabaster/40 border border-brand-teal/20 px-4 py-3 text-center text-lg font-bold tracking-widest focus:outline-none focus:border-brand-teal focus:bg-white text-brand-teal transition-all duration-300"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 border-2 border-brand-gold py-3 text-sm font-semibold tracking-wider bg-brand-gold text-brand-alabaster hover:bg-brand-teal hover:border-brand-teal transition-all duration-300"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Verify & Continue'}
              <ShieldCheck className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
