'use client';

import React, { useState, useEffect } from 'react';
import NavigationLayout from '@/components/NavigationLayout';
import { useLanguage } from '@/context/LanguageContext';
import { CalendarRange, Plus, Calendar, Clock, Info, CheckCircle, RefreshCw, Edit3, Trash2 } from 'lucide-react';

export default function Visits() {
  const { t, locale } = useLanguage();
  const [visits, setVisits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [branchId, setBranchId] = useState('');
  const [type, setType] = useState('ROUTINE');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [branches, setBranches] = useState<any[]>([]);

  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [editingVisitId, setEditingVisitId] = useState('');

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://localhost:3001/api/branches', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch branches');
      if (Array.isArray(data)) {
        setBranches(data);
        if (data.length > 0) {
          setBranchId(data[0].id);
        }
      }
    } catch (err) {
      const fallback = [
        { id: '1', name: locale === 'ar' ? 'الفرع الرئيسي بالرياض' : 'Riyadh HQ Branch' },
        { id: '2', name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' },
      ];
      setBranches(fallback);
      setBranchId('1');
    }
  };

  const fetchVisits = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch('http://localhost:3001/api/visits', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setVisits(data);
    } catch (err) {
      console.warn('Using seeded mock visits list.');
      setVisits([
        {
          id: '1',
          branch: { id: '1', name: locale === 'ar' ? 'الفرع الرئيسي بالرياض' : 'Riyadh HQ Branch' },
          type: 'ROUTINE',
          scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'SCHEDULED',
          notes: 'Standard annual Civil Defense audit. Reviewing exit plans and structural fire protection.'
        },
        {
          id: '2',
          branch: { id: '2', name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' },
          type: 'LICENSE_RENEWAL',
          scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'COMPLETED',
          notes: 'Urgent check for license renewal. High density survey completed.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisits();
    fetchBranches();
  }, [locale]);

  const handleEditClick = (visit: any) => {
    setIsEditing(true);
    setEditingVisitId(visit.id);
    setBranchId(visit.branch.id || branchId);
    setType(visit.type);
    try {
      const dateStr = new Date(visit.scheduledAt).toISOString().substring(0, 16);
      setScheduledAt(dateStr);
    } catch (e) {
      setScheduledAt('');
    }
    setNotes(visit.notes || '');
    setShowForm(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm('Are you sure you want to delete this visit? / هل أنت متأكد من حذف هذه الزيارة؟')) return;
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`http://localhost:3001/api/visits/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete visit');
      fetchVisits();
    } catch (err) {
      console.warn('Simulating visit deletion locally...');
      setVisits(visits.filter(v => v.id !== id));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('access_token');
      const url = isEditing
        ? `http://localhost:3001/api/visits/${editingVisitId}`
        : 'http://localhost:3001/api/visits';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          branchId,
          type,
          scheduledAt,
          notes,
        })
      });

      if (!res.ok) throw new Error('Failed to save visit');

      setShowForm(false);
      setIsEditing(false);
      setEditingVisitId('');
      setNotes('');
      fetchVisits();
    } catch (err) {
      console.warn('Simulating inspection visit scheduling locally...');
      const targetBranch = branches.find(b => b.id === branchId) || { name: 'Riyadh HQ' };
      if (isEditing) {
        setVisits(visits.map(v => v.id === editingVisitId ? {
          ...v,
          branch: { name: targetBranch.name },
          type,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : v.scheduledAt,
          notes
        } : v));
      } else {
        const newVisit = {
          id: Math.random().toString(),
          branch: { name: targetBranch.name },
          type,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : new Date().toISOString(),
          status: 'SCHEDULED',
          notes
        };
        setVisits([...visits, newVisit]);
      }
      setShowForm(false);
      setIsEditing(false);
      setEditingVisitId('');
      setNotes('');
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
              {t('visits')}
            </h2>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 border-2 border-brand-teal px-4 py-2 font-semibold text-sm bg-brand-teal text-brand-alabaster hover:bg-brand-gold hover:border-brand-gold transition-all rounded-none"
          >
            <Plus className="w-4 h-4" />
            {t('schedule_visit')}
          </button>
        </div>

        {/* Schedule Visit Form Overlay */}
        {showForm && (
          <div className="border border-brand-teal/20 bg-white p-6 shadow-md mb-8 animate-reveal max-w-xl">
            <h3 className="text-xl font-bold text-brand-teal border-b border-brand-teal/10 pb-2 mb-6">
              {isEditing ? 'Edit Inspection Visit' : t('schedule_visit')}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('select_branch')}</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('visit_type')}</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  >
                    <option value="ROUTINE">{t('routine')}</option>
                    <option value="LICENSE_RENEWAL">{t('license_renewal')}</option>
                    <option value="EMERGENCY">{t('emergency')}</option>
                    <option value="FOLLOW_UP">{t('follow_up')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('scheduled_date')}</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    required
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('description')}</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-brand-alabaster/40 border border-brand-teal/20 px-3 py-2 text-sm focus:outline-none focus:border-brand-teal text-brand-teal"
                ></textarea>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setIsEditing(false);
                    setEditingVisitId('');
                    setNotes('');
                  }}
                  className="px-4 py-2 border border-brand-teal/20 text-brand-teal font-semibold text-sm hover:bg-brand-alabaster"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-teal border-2 border-brand-teal text-brand-alabaster font-semibold text-sm hover:bg-brand-gold hover:border-brand-gold transition-all"
                >
                  {isEditing ? 'Save Changes' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Visits listings */}
        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-8 h-8 text-brand-teal animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {visits.map((visit) => {
              const dateObj = new Date(visit.scheduledAt);
              const daysLeft = Math.ceil((dateObj.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              const isToday = daysLeft === 0;

              return (
                <div key={visit.id} className="border border-brand-teal/10 bg-white p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
                  <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                    visit.status === 'OVERDUE' ? 'bg-red-600' : visit.status === 'COMPLETED' ? 'bg-green-600' : 'bg-brand-teal'
                  }`}></div>

                  <div className="space-y-2 flex-1 md:pl-4">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-xl font-bold text-brand-teal">{visit.branch.name}</h3>
                      <span className="text-[10px] bg-brand-gold/15 text-brand-gold-dark font-bold px-2 py-0.5 uppercase tracking-wider">
                        {t(visit.type.toLowerCase())}
                      </span>
                    </div>
                    {visit.notes && <p className="text-xs text-brand-teal/70 leading-relaxed max-w-xl">{visit.notes}</p>}
                    
                    {visit.status === 'SCHEDULED' && daysLeft >= 0 && (
                      <div className="flex items-center gap-2 text-brand-gold text-xs font-bold mt-2 uppercase tracking-wide">
                        <Clock className="w-4 h-4" />
                        <span>Countdown Alert: {daysLeft === 0 ? 'Inspection Today' : `${daysLeft} days remaining`}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 text-right self-stretch justify-between md:justify-center">
                    <div className="flex items-center gap-2 text-xs font-bold text-brand-teal/60">
                      <Calendar className="w-4 h-4 text-brand-gold" />
                      {dateObj.toLocaleString()}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`inline-block text-xs px-3 py-1 font-bold tracking-wider ${
                        visit.status === 'SCHEDULED'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : visit.status === 'COMPLETED'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {t(visit.status.toLowerCase())}
                      </span>
                      
                      {/* Action Buttons */}
                      <button
                        onClick={() => handleEditClick(visit)}
                        className="p-1 border border-brand-teal/20 text-brand-teal hover:bg-brand-teal hover:text-white transition-all"
                        title="Edit Visit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(visit.id)}
                        className="p-1 border border-red-200 text-red-600 hover:bg-red-50 transition-all"
                        title="Delete Visit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </NavigationLayout>
  );
}
