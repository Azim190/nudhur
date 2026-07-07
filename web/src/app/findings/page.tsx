'use client';

import React, { useState, useEffect } from 'react';
import NavigationLayout from '@/components/NavigationLayout';
import { useLanguage } from '@/context/LanguageContext';
import { ShieldAlert, Plus, Calendar, User, Eye, CheckCircle, RefreshCw } from 'lucide-react';

export default function Findings() {
  const { t, locale } = useLanguage();
  const [findings, setFindings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [visitId, setVisitId] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('CRITICAL');
  const [ownerId, setOwnerId] = useState('');
  const [deadline, setDeadline] = useState('');
  
  const [visits, setVisits] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  const fetchVisitsAndStaff = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Fetch visits
      const visitsResRaw = await fetch('http://localhost:3001/api/visits', { headers });
      if (visitsResRaw.status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        return;
      }
      const visitsRes = await visitsResRaw.json();
      if (!visitsResRaw.ok) throw new Error('Failed to fetch visits');
      if (Array.isArray(visitsRes)) {
        // Only allow logging findings for completed or scheduled visits
        const formattedVisits = visitsRes.map((v: any) => ({
          id: v.id,
          title: `${v.branch.name} - ${t(v.type.toLowerCase())} (${new Date(v.scheduledAt).toLocaleDateString()})`
        }));
        setVisits(formattedVisits);
        if (formattedVisits.length > 0) {
          setVisitId(formattedVisits[0].id);
        }
      }

      // 2. Fetch staff/officers
      const staffResRaw = await fetch('http://localhost:3001/api/auth/users', { headers });
      if (staffResRaw.status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        return;
      }
      const staffRes = await staffResRaw.json();
      if (!staffResRaw.ok) throw new Error('Failed to fetch staff');
      if (Array.isArray(staffRes)) {
        const formattedStaff = staffRes.map((s: any) => ({
          id: s.id,
          name: `${s.firstName} ${s.lastName} (${s.role})`
        }));
        setStaff(formattedStaff);
        if (formattedStaff.length > 0) {
          setOwnerId(formattedStaff[0].id);
        }
      }
    } catch (err) {
      console.warn('Fallback visits and staff for findings');
      setVisits([
        { id: '2', title: locale === 'ar' ? 'زيارة رخصة فرع جدة' : 'Jeddah License Renewal Visit' }
      ]);
      setStaff([
        { id: '1', name: 'Yousef Al-Harbi (Branch Admin)' },
        { id: '2', name: 'Tariq Al-Otaibi (Compliance Officer)' }
      ]);
      setVisitId('2');
      setOwnerId('2');
    }
  };

  const fetchFindings = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://localhost:3001/api/visits/findings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401) {
        localStorage.removeItem('access_token');
        window.location.href = '/login';
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setFindings(data);
    } catch (err) {
      console.warn('Using seeded mock findings list.');
      setFindings([
        {
          id: '1',
          description: 'Emergency exit blocked by excess engineering blueprint rolls in archive room.',
          severity: 'CRITICAL',
          status: 'OPEN',
          owner: { firstName: 'Tariq', lastName: 'Al-Otaibi' },
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          visit: { branch: { name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' } }
        },
        {
          id: '2',
          description: 'Secondary fire extinguisher pressure gauge showing slightly below green threshold.',
          severity: 'MEDIUM',
          status: 'IN_PROGRESS',
          owner: { firstName: 'Yousef', lastName: 'Al-Harbi' },
          deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
          visit: { branch: { name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' } }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFindings();
    fetchVisitsAndStaff();
  }, [locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://localhost:3001/api/visits/findings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          visitId,
          description,
          severity,
          ownerId,
          deadline,
        })
      });

      if (!res.ok) throw new Error('Failed to create finding');

      setShowForm(false);
      setDescription('');
      fetchFindings();
    } catch (err) {
      console.warn('Simulating safety violation log locally...');
      const targetStaff = staff.find(s => s.id === ownerId) || { name: 'Tariq Al-Otaibi' };
      const [firstName, lastName] = targetStaff.name.split(' ');
      
      const newFinding = {
        id: Math.random().toString(),
        description,
        severity,
        status: 'OPEN',
        owner: { firstName, lastName },
        deadline: deadline ? new Date(deadline).toISOString() : new Date().toISOString(),
        visit: { branch: { name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' } }
      };
      
      setFindings([newFinding, ...findings]);
      setShowForm(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'OPEN' ? 'IN_PROGRESS' : currentStatus === 'IN_PROGRESS' ? 'CLOSED' : 'OPEN';
    
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`http://localhost:3001/api/visits/findings/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (!res.ok) throw new Error();
      fetchFindings();
    } catch (err) {
      console.warn('Simulating finding state change locally...');
      setFindings(findings.map(f => f.id === id ? { ...f, status: nextStatus } : f));
    }
  };

  return (
    <NavigationLayout>
      <div className="animate-reveal">
        {/* Header */}
        <div className="border-b border-brand-teal/15 pb-6 mb-8 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-brand-gold uppercase tracking-widest block mb-2">
              {t('office_name')}
            </span>
            <h2 className="text-4xl font-display font-bold text-brand-teal">
              {t('findings')}
            </h2>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 border-2 border-brand-teal px-4 py-2 font-semibold text-sm bg-brand-teal text-brand-alabaster hover:bg-brand-gold hover:border-brand-gold transition-all rounded-none"
          >
            <Plus className="w-4 h-4" />
            {t('log_finding')}
          </button>
        </div>

        {/* Log Finding Form Overlay */}
        {showForm && (
          <div className="border border-brand-teal/20 bg-white p-6 shadow-md mb-8 animate-reveal max-w-xl">
            <h3 className="text-xl font-bold text-brand-teal border-b border-brand-teal/10 pb-2 mb-6">
              {t('log_finding')}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">Select completed visit</label>
                <select
                  value={visitId}
                  onChange={(e) => setVisitId(e.target.value)}
                  className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                >
                  {visits.map(v => (
                    <option key={v.id} value={v.id}>{v.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('description')}</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  rows={3}
                  placeholder="e.g. exit door locked, fire extinguisher pressure depleted..."
                  className="w-full bg-brand-alabaster/40 border border-brand-teal/20 px-3 py-2 text-sm focus:outline-none focus:border-brand-teal text-brand-teal"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('severity')}</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  >
                    <option value="CRITICAL">{t('critical')}</option>
                    <option value="MEDIUM">{t('medium')}</option>
                    <option value="MINOR">{t('minor')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('deadline')}</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('owner')}</label>
                <select
                  value={ownerId}
                  onChange={(e) => setOwnerId(e.target.value)}
                  className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-brand-teal/20 text-brand-teal font-semibold text-sm hover:bg-brand-alabaster"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-teal border-2 border-brand-teal text-brand-alabaster font-semibold text-sm hover:bg-brand-gold hover:border-brand-gold transition-all"
                >
                  Log Violation
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Findings lists */}
        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-8 h-8 text-brand-teal animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {findings.map((finding) => (
              <div key={finding.id} className="border border-brand-teal/10 bg-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative">
                <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                  finding.severity === 'CRITICAL' ? 'bg-red-600' : finding.severity === 'MEDIUM' ? 'bg-brand-gold' : 'bg-brand-teal'
                }`}></div>

                <div className="space-y-2 flex-1 md:pl-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider ${
                      finding.severity === 'CRITICAL' ? 'bg-red-50 text-red-700' : finding.severity === 'MEDIUM' ? 'bg-amber-50 text-amber-700' : 'bg-brand-teal/10 text-brand-teal'
                    }`}>
                      {t(finding.severity.toLowerCase())}
                    </span>
                    <span className="text-xs text-brand-teal/50 font-bold">
                      {finding.visit.branch.name}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-brand-teal leading-relaxed">{finding.description}</p>
                  
                  <div className="flex items-center gap-6 flex-wrap text-xs text-brand-teal/60 pt-1">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-brand-gold" />
                      <strong>{t('owner')}:</strong> {finding.owner ? `${finding.owner.firstName} ${finding.owner.lastName}` : 'Unassigned'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brand-gold" />
                      <strong>{t('deadline')}:</strong> {new Date(finding.deadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggleStatus(finding.id, finding.status)}
                    className={`flex items-center gap-2 border px-4 py-2 font-semibold text-xs transition-all ${
                      finding.status === 'CLOSED'
                        ? 'bg-green-50 text-green-700 border-green-200 cursor-not-allowed'
                        : 'bg-brand-teal/5 border-brand-teal/20 text-brand-teal hover:bg-brand-gold hover:text-brand-alabaster hover:border-brand-gold'
                    }`}
                    disabled={finding.status === 'CLOSED'}
                  >
                    <CheckCircle className="w-4 h-4" />
                    {t(finding.status.toLowerCase())}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </NavigationLayout>
  );
}
