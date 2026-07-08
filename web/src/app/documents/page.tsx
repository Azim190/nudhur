'use client';

import React, { useState, useEffect } from 'react';
import NavigationLayout from '@/components/NavigationLayout';
import { useLanguage } from '@/context/LanguageContext';
import { FileText, Plus, Calendar, Download, Building, RefreshCw } from 'lucide-react';
import { API_URL } from '@/config';

export default function Documents() {
  const { t, locale } = useLanguage();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [branchId, setBranchId] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState('CD_LICENSE');
  const [expiryDate, setExpiryDate] = useState('');
  const [fileUrl, setFileUrl] = useState('https://nudhur-storage.s3.amazonaws.com/docs/new-license.pdf');
  const [branches, setBranches] = useState<any[]>([]);

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/api/branches`, {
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

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/api/visits/documents`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setDocuments(data);
    } catch (err) {
      console.warn('Using seeded mock documents list.');
      setDocuments([
        {
          id: '1',
          title: 'Civil Defense General Safety License - Riyadh HQ',
          type: 'CD_LICENSE',
          fileUrl: 'https://nudhur-storage.s3.amazonaws.com/docs/cd-license-riyadh.pdf',
          expiryDate: '2026-12-31T00:00:00.000Z',
          status: 'VALID',
          branch: { name: locale === 'ar' ? 'الفرع الرئيسي بالرياض' : 'Riyadh HQ Branch' }
        },
        {
          id: '2',
          title: 'Fire Safety Certificate - Jeddah Office',
          type: 'FIRE_SYSTEM_CERT',
          fileUrl: 'https://nudhur-storage.s3.amazonaws.com/docs/fire-safety-jeddah.pdf',
          expiryDate: '2026-08-30T00:00:00.000Z',
          status: 'EXPIRING',
          branch: { name: locale === 'ar' ? 'فرع جدة' : 'Jeddah Branch Office' }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
    fetchBranches();
  }, [locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_URL}/api/visits/documents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          branchId,
          title,
          type,
          fileUrl,
          expiryDate,
        })
      });

      if (!res.ok) throw new Error('Failed to upload document');

      setShowForm(false);
      setTitle('');
      setExpiryDate('');
      fetchDocuments();
    } catch (err) {
      console.warn('Simulating document archive locally...');
      const targetBranch = branches.find(b => b.id === branchId) || { name: 'Riyadh HQ Branch' };
      const newDoc = {
        id: Math.random().toString(),
        title,
        type,
        fileUrl,
        expiryDate: expiryDate ? new Date(expiryDate).toISOString() : new Date().toISOString(),
        status: new Date(expiryDate) < new Date() ? 'EXPIRED' : new Date(expiryDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) ? 'EXPIRING' : 'VALID',
        branch: { name: targetBranch.name }
      };

      setDocuments([...documents, newDoc]);
      setShowForm(false);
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
              {t('documents')}
            </h2>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 border-2 border-brand-teal px-4 py-2 font-semibold text-sm bg-brand-teal text-brand-alabaster hover:bg-brand-gold hover:border-brand-gold transition-all rounded-none"
          >
            <Plus className="w-4 h-4" />
            {t('upload_document')}
          </button>
        </div>

        {/* Upload Document Form Overlay */}
        {showForm && (
          <div className="border border-brand-teal/20 bg-white p-6 shadow-md mb-8 animate-reveal max-w-xl">
            <h3 className="text-xl font-bold text-brand-teal border-b border-brand-teal/10 pb-2 mb-6">
              {t('upload_document')}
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

              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('doc_title')}</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g. Civil Defense Safety License"
                  className="w-full bg-brand-alabaster/40 border border-brand-teal/20 px-3 py-2 text-sm focus:outline-none focus:border-brand-teal text-brand-teal"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('doc_type')}</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  >
                    <option value="CD_LICENSE">Civil Defense License</option>
                    <option value="FIRE_SYSTEM_CERT">Fire System Inspector Cert</option>
                    <option value="VISIT_REPORT">Past Audit Report</option>
                    <option value="OTHER">Other compliance file</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">{t('expiry_date')}</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    required
                    className="w-full bg-brand-alabaster border border-brand-teal/20 px-3 py-2 text-sm text-brand-teal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-brand-teal uppercase tracking-wider mb-1">File URL / Storage Link</label>
                <input
                  type="text"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  required
                  className="w-full bg-brand-alabaster/40 border border-brand-teal/20 px-3 py-2 text-sm focus:outline-none focus:border-brand-teal text-brand-teal"
                />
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
                  Archive Document
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Documents list */}
        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-8 h-8 text-brand-teal animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {documents.map((doc) => (
              <div key={doc.id} className="border border-brand-teal/10 bg-white p-6 shadow-sm flex justify-between items-center gap-6 relative group">
                <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                  doc.status === 'EXPIRED' ? 'bg-red-600' : doc.status === 'EXPIRING' ? 'bg-brand-gold' : 'bg-green-600'
                }`}></div>

                <div className="space-y-1.5 flex-1 pl-4">
                  <h3 className="text-base font-bold text-brand-teal group-hover:text-brand-gold transition-colors truncate max-w-sm">
                    {doc.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-brand-teal/60">
                    <span className="flex items-center gap-1">
                      <Building className="w-3.5 h-3.5 text-brand-gold" />
                      {doc.branch.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-gold" />
                      {t('expiry_date')}: {new Date(doc.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="text-[9px] bg-brand-teal/10 text-brand-teal font-bold px-2 py-0.5 uppercase tracking-wider">
                      {doc.type.replace('_', ' ')}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider ${
                      doc.status === 'EXPIRED'
                        ? 'bg-red-50 text-red-700'
                        : doc.status === 'EXPIRING'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-green-50 text-green-700'
                    }`}>
                      {t(doc.status.toLowerCase())}
                    </span>
                  </div>
                </div>

                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 border border-brand-teal/20 text-brand-teal rounded-none flex items-center justify-center hover:bg-brand-teal hover:text-brand-alabaster hover:border-brand-teal transition-all"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </NavigationLayout>
  );
}
