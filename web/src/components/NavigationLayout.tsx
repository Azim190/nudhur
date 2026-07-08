'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { LayoutDashboard, Building2, CalendarRange, ShieldAlert, FileText, Settings, LogOut, Globe, UserCheck } from 'lucide-react';
import { API_URL } from '@/config';

export const NavigationLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, locale, toggleLanguage, dir } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      // Fallback dummy user for demo if not logged in
      setUser({
        firstName: 'Fahad',
        lastName: 'Al-Mansour',
        email: 'admin@mumtazpro.com',
        role: 'SUPER_ADMIN',
      });
    }
  }, []);

  const [triggeredAlarms, setTriggeredAlarms] = useState<Set<string>>(new Set());
  const [notificationPermission, setNotificationPermission] = useState<string>('granted');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(setNotificationPermission);
      }
    }
  }, []);

  useEffect(() => {
    const triggerDesktopAlarm = (visit: any) => {
      // 1. Synthesize audio alarm sound using Web Audio API
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        const playBeep = (delay: number) => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = 587.33; // D5 note
          osc.connect(gainNode);
          gainNode.connect(audioCtx.destination);

          gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime + delay);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + delay + 0.4);

          osc.start(audioCtx.currentTime + delay);
          osc.stop(audioCtx.currentTime + delay + 0.5);
        };

        // Play 3 ring intervals
        playBeep(0);
        playBeep(0.5);
        playBeep(1.0);
      } catch (e) {
        console.error('AudioContext synth alert failed:', e);
      }

      // 2. Desktop push notification
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(`🚨 CIVIL DEFENSE VISIT STARTED!`, {
          body: `An inspection visit at branch "${visit.branchName}" is scheduled for NOW. Check safety files immediately.`,
          requireInteraction: true
        });
      }
    };

    const checkVisitTimes = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) return;
        const headers = { 'Authorization': `Bearer ${token}` };
        const res = await fetch(`${API_URL}/api/visits`, { headers });
        const visits = await res.json();
        
        if (Array.isArray(visits)) {
          const now = new Date();
          
          for (const visit of visits) {
            if (visit.status !== 'SCHEDULED') continue;
            
            const visitTime = new Date(visit.scheduledAt);
            const diffMinutes = (now.getTime() - visitTime.getTime()) / 60000;
            
            // Trigger if within a 6-minute window (1 min before to 5 mins after)
            if (diffMinutes >= -1 && diffMinutes <= 5 && !triggeredAlarms.has(visit.id)) {
              setTriggeredAlarms(prev => {
                const updated = new Set(prev);
                updated.add(visit.id);
                return updated;
              });

              triggerDesktopAlarm({
                id: visit.id,
                branchName: visit.branch.name
              });

              // Dispatch backend triggers to push email/SMS/Mobile notifications
              fetch(`${API_URL}/api/visits/check-alerts`, {
                method: 'POST',
                headers
              }).catch(() => null);
            }
          }
        }
      } catch (e) {
        // Silent fallbacks
      }
    };

    checkVisitTimes();
    const interval = setInterval(checkVisitTimes, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [triggeredAlarms]);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const navItems = [
    { name: t('dashboard'), path: '/dashboard', icon: LayoutDashboard },
    { name: t('branches'), path: '/branches', icon: Building2 },
    { name: t('visits'), path: '/visits', icon: CalendarRange },
    { name: t('findings'), path: '/findings', icon: ShieldAlert },
    { name: t('documents'), path: '/documents', icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-brand-alabaster text-brand-teal-dark font-sans" dir={dir}>
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-l border-brand-teal/15 bg-white flex flex-col justify-between p-6 shadow-md z-30">
        <div>
          {/* Brand header */}
          <div className="mb-10 text-center relative">
            <div className="absolute top-0 right-0 left-0 bottom-0 bg-brand-gold/5 -skew-y-3 z-0 pointer-events-none"></div>
            <h1 className="text-3xl font-display font-bold text-brand-teal relative z-10 pt-2">
              {t('title')}
            </h1>
            <p className="text-[10px] tracking-widest uppercase font-semibold text-brand-gold relative z-10 pb-2">
              {t('subtitle')}
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-all duration-300 border-l-2 border-r-2 ${
                    isActive
                      ? 'bg-brand-teal text-brand-alabaster border-brand-gold'
                      : 'text-brand-teal/70 hover:bg-brand-alabaster border-transparent hover:text-brand-teal'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & controls */}
        <div className="border-t border-brand-teal/10 pt-6 space-y-4">
          {user && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-teal/10 border border-brand-gold/30 rounded-none flex items-center justify-center text-brand-teal font-bold">
                {user.firstName[0]}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate">{`${user.firstName} ${user.lastName}`}</p>
                <span className="inline-block text-[9px] bg-brand-gold/20 text-brand-gold-dark px-2 py-0.5 font-bold uppercase tracking-wider">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={toggleLanguage}
              className="flex items-center justify-center gap-1 border border-brand-teal/25 py-2 font-semibold hover:bg-brand-alabaster transition-all"
            >
              <Globe className="w-3 h-3" />
              {locale === 'ar' ? 'English' : 'العربية'}
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-1 border border-red-200 text-red-600 py-2 font-semibold hover:bg-red-50 transition-all"
            >
              <LogOut className="w-3 h-3" />
              {t('logout')}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Screen Content Area */}
      <main className="flex-1 p-8 overflow-y-auto relative min-h-screen">
        {notificationPermission !== 'granted' && (
          <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 text-amber-900 text-sm font-semibold flex items-center justify-between shadow-sm animate-reveal">
            <span className="flex items-center gap-2">
              <span>⚠️</span>
              <span>
                {locale === 'ar' 
                  ? 'يرجى تفعيل التنبيهات من إعدادات المتصفح لتلقي إنذارات زيارات الدفاع المدني فوراً.' 
                  : 'Please enable browser notifications in your browser settings to receive instant Civil Defense inspection alarms.'}
              </span>
            </span>
            {notificationPermission === 'default' && (
              <button 
                onClick={() => {
                  if ('Notification' in window) {
                    Notification.requestPermission().then(setNotificationPermission);
                  }
                }}
                className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 font-bold text-xs shadow transition-all ml-4"
              >
                {locale === 'ar' ? 'تمكين التنبيهات' : 'Enable Notifications'}
              </button>
            )}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};
export default NavigationLayout;
