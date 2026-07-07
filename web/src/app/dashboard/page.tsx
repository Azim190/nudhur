'use client';

import React, { useState, useEffect } from 'react';
import NavigationLayout from '@/components/NavigationLayout';
import { useLanguage } from '@/context/LanguageContext';
import { Calendar, ShieldAlert, FileText, CheckCircle, TrendingUp, AlertTriangle, User, History } from 'lucide-react';

export default function Dashboard() {
  const { t, locale } = useLanguage();
  
  // Dashboard states
  const [stats, setStats] = useState({
    upcomingVisits: 1,
    expiringLicenses: 1,
    overdueFindings: 1,
    complianceRate: '85%',
  });

  const [recentVisits, setRecentVisits] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [chartData, setChartData] = useState({
    critical: 0,
    medium: 0,
    minor: 0,
    criticalPercent: 0,
    mediumPercent: 0,
    minorPercent: 0,
    open: 0,
    inProgress: 0,
    closed: 0,
    openPercent: 0,
    inProgressPercent: 0,
    closedPercent: 100,
    total: 0,
  });

  useEffect(() => {
    async function fetchDashboardData() {
      const token = localStorage.getItem('access_token');
      const headers = { 'Authorization': `Bearer ${token}` };
      let hasData = false;

      try {
        const visitsRes = await fetch('http://localhost:3001/api/visits', { headers }).then(r => r.json());
        if (visitsRes && (visitsRes.statusCode === 401 || visitsRes.message === 'Unauthorized' || visitsRes.error === 'Unauthorized')) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
          return;
        }
        if (Array.isArray(visitsRes)) {
          setRecentVisits(visitsRes.slice(0, 3));
          
          // Compute live metrics
          const scheduled = visitsRes.filter((v: any) => v.status === 'SCHEDULED').length;
          
          // Fetch branches to calculate expiring licenses
          let expiringCount = 1;
          try {
            const branchesRes = await fetch('http://localhost:3001/api/branches', { headers }).then(r => r.json());
            if (Array.isArray(branchesRes)) {
              const now = new Date();
              const limit = new Date();
              limit.setDate(now.getDate() + 30);
              expiringCount = branchesRes.filter((b: any) => {
                const exp = new Date(b.licenseExpiryDate);
                return exp >= now && exp <= limit;
              }).length;
            }
          } catch (e) {
            console.warn('Branches fetch failed for metrics');
          }

          // Fetch findings to calculate overdue violations and dynamic compliance rate
          let overdueCount = 0;
          let complianceRate = '100%';
          try {
            const findingsRes = await fetch('http://localhost:3001/api/visits/findings', { headers }).then(r => r.json());
            if (Array.isArray(findingsRes)) {
              overdueCount = findingsRes.filter((f: any) => 
                (f.status === 'OPEN' || f.status === 'IN_PROGRESS') && 
                new Date(f.deadline) < new Date()
              ).length;

              const total = findingsRes.length;
              if (total > 0) {
                const activeCount = findingsRes.filter((f: any) => f.status !== 'CLOSED').length;
                const rate = Math.round(((total - activeCount) / total) * 100);
                complianceRate = `${rate}%`;

                // Calculate severity metrics
                const crit = findingsRes.filter((f: any) => f.severity === 'CRITICAL').length;
                const med = findingsRes.filter((f: any) => f.severity === 'MEDIUM').length;
                const min = findingsRes.filter((f: any) => f.severity === 'MINOR').length;

                // Calculate status metrics
                const op = findingsRes.filter((f: any) => f.status === 'OPEN').length;
                const ip = findingsRes.filter((f: any) => f.status === 'IN_PROGRESS').length;
                const cl = findingsRes.filter((f: any) => f.status === 'CLOSED').length;

                setChartData({
                  critical: crit,
                  medium: med,
                  minor: min,
                  criticalPercent: Math.round((crit / total) * 100),
                  mediumPercent: Math.round((med / total) * 100),
                  minorPercent: Math.round((min / total) * 100),
                  open: op,
                  inProgress: ip,
                  closed: cl,
                  openPercent: Math.round((op / total) * 100),
                  inProgressPercent: Math.round((ip / total) * 100),
                  closedPercent: Math.round((cl / total) * 100),
                  total,
                });
              } else {
                setChartData({
                  critical: 0, medium: 0, minor: 0,
                  criticalPercent: 0, mediumPercent: 0, minorPercent: 0,
                  open: 0, inProgress: 0, closed: 0,
                  openPercent: 0, inProgressPercent: 0, closedPercent: 100,
                  total: 0
                });
              }
            }
          } catch (e) {
            console.warn('Findings fetch failed for metrics');
          }

          setStats({
            upcomingVisits: scheduled,
            expiringLicenses: expiringCount,
            overdueFindings: overdueCount,
            complianceRate,
          });
          hasData = true;
        }
      } catch (err) {
        console.warn('Visits fetch failed, falling back.');
      }

      // Fetch audit logs
      try {
        const logsRes = await fetch('http://localhost:3001/api/audit', { headers }).then(r => r.json());
        if (Array.isArray(logsRes)) {
          setRecentLogs(logsRes.slice(0, 3).map((l: any) => ({
            id: l.id,
            action: l.action,
            details: l.details,
            user: l.user ? `${l.user.firstName} ${l.user.lastName}` : 'System',
            time: new Date(l.createdAt).toLocaleTimeString(),
            ip: l.ipAddress
          })));
        }
      } catch (err) {
        console.warn('Audit logs fetch failed.');
      }

      if (!hasData) {
        // Seed mock state fallback
        setRecentVisits([
          {
            id: '1',
            branch: { name: locale === 'ar' ? 'الفرع الرئيسي بالرياض' : 'Riyadh HQ Branch' },
            type: 'ROUTINE',
            scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'SCHEDULED',
          },
          {
            id: '2',
            branch: { name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' },
            type: 'LICENSE_RENEWAL',
            scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'COMPLETED',
          }
        ]);

        setRecentLogs([
          { id: '1', action: 'BRANCH_CREATE', details: 'Created branch: Riyadh HQ Branch', user: 'Fahad Al-Mansour', time: '2 mins ago', ip: '192.168.1.4' },
          { id: '2', action: 'LOGIN_SUCCESS', details: 'Successful 2FA login verification', user: 'Fahad Al-Mansour', time: '10 mins ago', ip: '192.168.1.4' },
          { id: '3', action: 'DOCUMENT_UPLOAD', details: 'Uploaded fire Safety Certificate', user: 'Tariq Al-Otaibi', time: '1 hour ago', ip: '192.168.1.18' }
        ]);
      }

      setLoading(false);
    }

    fetchDashboardData();
  }, [locale]);

  return (
    <NavigationLayout>
      <div className="animate-reveal">
        {/* Editorial Title Header */}
        <div className="border-b border-brand-teal/15 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-brand-gold uppercase tracking-widest block mb-2">
              {t('office_name')}
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-brand-teal leading-tight">
              {t('dashboard')}
            </h2>
          </div>
          <div className="text-xs text-brand-teal/50 font-semibold tracking-wider">
            {new Date().toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            })}
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="relative border border-brand-teal/10 bg-white p-6 shadow-sm overflow-hidden flex justify-between items-center group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-teal"></div>
            <div>
              <p className="text-xs font-bold text-brand-teal/50 uppercase tracking-widest mb-1">{t('upcoming_inspections')}</p>
              <h3 className="text-3xl font-display font-bold text-brand-teal">{stats.upcomingVisits}</h3>
            </div>
            <Calendar className="w-8 h-8 text-brand-teal/20 group-hover:text-brand-teal/40 transition-colors" />
          </div>

          <div className="relative border border-brand-teal/10 bg-white p-6 shadow-sm overflow-hidden flex justify-between items-center group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-brand-gold"></div>
            <div>
              <p className="text-xs font-bold text-brand-teal/50 uppercase tracking-widest mb-1">{t('expiring_licenses')}</p>
              <h3 className="text-3xl font-display font-bold text-brand-gold">{stats.expiringLicenses}</h3>
            </div>
            <FileText className="w-8 h-8 text-brand-gold/20 group-hover:text-brand-gold/40 transition-colors" />
          </div>

          <div className="relative border border-brand-teal/10 bg-white p-6 shadow-sm overflow-hidden flex justify-between items-center group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600"></div>
            <div>
              <p className="text-xs font-bold text-brand-teal/50 uppercase tracking-widest mb-1">{t('overdue_findings')}</p>
              <h3 className="text-3xl font-display font-bold text-red-600">{stats.overdueFindings}</h3>
            </div>
            <ShieldAlert className="w-8 h-8 text-red-600/20 group-hover:text-red-600/40 transition-colors" />
          </div>

          <div className="relative border border-brand-teal/10 bg-white p-6 shadow-sm overflow-hidden flex justify-between items-center group">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-green-600"></div>
            <div>
              <p className="text-xs font-bold text-brand-teal/50 uppercase tracking-widest mb-1">{t('compliance_rate')}</p>
              <h3 className="text-3xl font-display font-bold text-green-600">{stats.complianceRate}</h3>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600/20 group-hover:text-green-600/40 transition-colors" />
          </div>
        </div>

        {/* Visual Charts Layout (Tailwind Custom Elements) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          {/* Findings rate chart */}
          <div className="border border-brand-teal/10 bg-white p-6 shadow-sm">
            <h4 className="text-lg font-bold text-brand-teal border-b border-brand-teal/10 pb-3 mb-6 uppercase tracking-wider">
              {t('findings_rate')}
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('critical')}</span>
                  <span className="text-red-600">{chartData.critical} ({chartData.criticalPercent}%)</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-red-600 h-full transition-all duration-500" style={{ width: `${chartData.criticalPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('medium')}</span>
                  <span className="text-brand-gold">{chartData.medium} ({chartData.mediumPercent}%)</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-brand-gold h-full transition-all duration-500" style={{ width: `${chartData.mediumPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('minor')}</span>
                  <span className="text-brand-teal">{chartData.minor} ({chartData.minorPercent}%)</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-brand-teal h-full transition-all duration-500" style={{ width: `${chartData.minorPercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Closure speed chart */}
          <div className="border border-brand-teal/10 bg-white p-6 shadow-sm">
            <h4 className="text-lg font-bold text-brand-teal border-b border-brand-teal/10 pb-3 mb-6 uppercase tracking-wider">
              {t('closure_speed')}
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('open')}</span>
                  <span className="text-red-600">{chartData.openPercent}%</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-red-600 h-full transition-all duration-500" style={{ width: `${chartData.openPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('in_progress')}</span>
                  <span className="text-brand-gold">{chartData.inProgressPercent}%</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-brand-gold h-full transition-all duration-500" style={{ width: `${chartData.inProgressPercent}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('closed')}</span>
                  <span className="text-green-600">{chartData.closedPercent}%</span>
                </div>
                <div className="w-full bg-brand-alabaster h-3">
                  <div className="bg-green-600 h-full transition-all duration-500" style={{ width: `${chartData.closedPercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Details Section: Scheduled inspections & audit log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upcoming visits */}
          <div className="lg:col-span-2 border border-brand-teal/10 bg-white p-6 shadow-sm">
            <h4 className="text-lg font-bold text-brand-teal border-b border-brand-teal/10 pb-3 mb-4 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-gold" />
              {t('visits')}
            </h4>
            <div className="divide-y divide-brand-teal/5">
              {recentVisits.map((visit) => (
                <div key={visit.id} className="py-4 flex justify-between items-center gap-4 hover:bg-brand-alabaster/40 px-2 transition-colors">
                  <div>
                    <p className="font-semibold text-sm text-brand-teal">{visit.branch.name}</p>
                    <span className="text-[10px] bg-brand-teal/10 text-brand-teal px-2 py-0.5 font-bold uppercase tracking-wider">
                      {t(visit.type.toLowerCase())}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-brand-teal/60">
                      {new Date(visit.scheduledAt).toLocaleDateString()}
                    </p>
                    <span className={`inline-block text-[9px] px-2 py-0.5 font-bold uppercase tracking-wider ${
                      visit.status === 'SCHEDULED' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
                    }`}>
                      {t(visit.status.toLowerCase())}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Logs */}
          <div className="border border-brand-teal/10 bg-white p-6 shadow-sm">
            <h4 className="text-lg font-bold text-brand-teal border-b border-brand-teal/10 pb-3 mb-4 uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-brand-gold" />
              {t('audit_logs')}
            </h4>
            <div className="space-y-4">
              {recentLogs.map((log) => (
                <div key={log.id} className="text-xs border-l-2 border-brand-teal/30 pl-3 py-1">
                  <p className="font-bold text-brand-teal">{log.action}</p>
                  <p className="text-brand-teal/70 mt-0.5">{log.details}</p>
                  <div className="flex justify-between items-center text-[10px] text-brand-teal/40 mt-1">
                    <span className="flex items-center gap-1">
                      <User className="w-2.5 h-2.5" />
                      {log.user}
                    </span>
                    <span>{log.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </NavigationLayout>
  );
}
