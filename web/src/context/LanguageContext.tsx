'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Locale = 'en' | 'ar';

type LanguageContextType = {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  toggleLanguage: () => void;
  t: (key: string) => string;
};

const translations: Record<Locale, Record<string, string>> = {
  en: {
    'title': 'Nudhur',
    'subtitle': 'Civil Defense Visit Alert System',
    'office_name': 'Mumtaz Pro Consulting',
    'dashboard': 'Dashboard',
    'branches': 'Branches',
    'visits': 'Visits',
    'findings': 'Findings',
    'documents': 'Documents',
    'audit_logs': 'Audit Logs',
    'settings': 'Settings',
    'logout': 'Logout',
    'login': 'Login',
    'email': 'Email Address',
    'password': 'Password',
    'login_btn': 'Sign In',
    'upcoming_inspections': 'Upcoming Visits (7d)',
    'expiring_licenses': 'Expiring Licenses',
    'overdue_findings': 'Overdue Violations',
    'compliance_rate': 'Safety Compliance',
    'branch_name': 'Branch Name',
    'address': 'Address',
    'civil_defense_license': 'Civil Defense License #',
    'expiry_date': 'Expiry Date',
    'primary_officer': 'Primary Officer',
    'backup_officer': 'Backup Officer',
    'add_branch': 'Register Branch',
    'actions': 'Actions',
    'scheduled_date': 'Inspection Date',
    'visit_type': 'Inspection Type',
    'status': 'Status',
    'schedule_visit': 'Schedule Inspection',
    'severity': 'Severity',
    'deadline': 'Deadline',
    'owner': 'Assigned Owner',
    'log_finding': 'Log Safety Violation',
    'description': 'Description / Finding details',
    'upload_date': 'Uploaded At',
    'doc_title': 'Document Title',
    'doc_type': 'Category',
    'upload_document': 'Archive Compliance Certificate',
    'select_branch': 'Select Branch',
    'user': 'Initiated By',
    'action': 'Action',
    'timestamp': 'Timestamp',
    'ip_address': 'IP Address',
    'details': 'Operation Details',
    'welcome': 'Welcome',
    'alert_30d': '30 Days Alert Triggered',
    'notifications_sent': 'Push & Email Sent to Branch Officers',
    'critical': 'CRITICAL',
    'medium': 'MEDIUM',
    'minor': 'MINOR',
    'open': 'OPEN',
    'in_progress': 'IN PROGRESS',
    'closed': 'CLOSED',
    'routine': 'Routine Inspection',
    'license_renewal': 'License Renewal Audit',
    'emergency': 'Emergency Surprise Visit',
    'follow_up': 'Follow-up Re-audit',
    'scheduled': 'SCHEDULED',
    'completed': 'COMPLETED',
    'cancelled': 'CANCELLED',
    'overdue': 'OVERDUE',
    'arabic_btn': 'العربية',
    'english_btn': 'English',
    'preferred_notifications': 'Preferred Alert Channels',
    'save': 'Save Preferences',
    'findings_rate': 'Findings Severity Breakdown',
    'closure_speed': 'Findings Resolution Status'
  },
  ar: {
    'title': 'نُذُر',
    'subtitle': 'نظام التنبيه لزيارات الدفاع المدني',
    'office_name': 'مكتب ممتاز برو للاستشارات والهندسة',
    'dashboard': 'لوحة التحكم',
    'branches': 'الفروع والقطاعات',
    'visits': 'جدولة الزيارات',
    'findings': 'الملاحظات والمخالفات',
    'documents': 'أرشيف التراخيص',
    'audit_logs': 'سجل الأمان والرقابة',
    'settings': 'الإعدادات الشخصية',
    'logout': 'تسجيل الخروج',
    'login': 'تسجيل الدخول',
    'email': 'البريد الإلكتروني',
    'password': 'كلمة المرور',
    'login_btn': 'دخول النظام',
    'upcoming_inspections': 'زيارات مجدولة (٧ أيام)',
    'expiring_licenses': 'رخص أوشكت على الانتهاء',
    'overdue_findings': 'مخالفات متأخرة الإجراء',
    'compliance_rate': 'نسبة الامتثال للسلامة',
    'branch_name': 'اسم الفرع',
    'address': 'العنوان الوطني',
    'civil_defense_license': 'رقم ترخيص الدفاع المدني',
    'expiry_date': 'تاريخ انتهاء الترخيص',
    'primary_officer': 'المسؤول الأول',
    'backup_officer': 'المسؤول الاحتياطي',
    'add_branch': 'تسجيل فرع جديد',
    'actions': 'الإجراءات',
    'scheduled_date': 'تاريخ الزيارة المجدول',
    'visit_type': 'نوع الزيارة',
    'status': 'الحالة',
    'schedule_visit': 'جدولة زيارة تفتيشية',
    'severity': 'مستوى الخطورة',
    'deadline': 'المهلة النهائية للإصلاح',
    'owner': 'مسؤول الإجراء التصحيحي',
    'log_finding': 'تسجيل مخالفة سلامة',
    'description': 'تفاصيل المخالفة / الملاحظة',
    'upload_date': 'تاريخ الأرشفة',
    'doc_title': 'عنوان المستند',
    'doc_type': 'نوع الشهادة',
    'upload_document': 'أرشفة شهادة امتثال جديدة',
    'select_branch': 'اختر الفرع',
    'user': 'بواسطة المستخدم',
    'action': 'نوع العملية',
    'timestamp': 'الوقت والتاريخ',
    'ip_address': 'عنوان IP',
    'details': 'تفاصيل العملية',
    'welcome': 'مرحباً بك',
    'alert_30d': 'تم تفعيل منبه ٣٠ يوم',
    'notifications_sent': 'تم إرسال إشعار فوري وبريد إلكتروني لمسؤولي الفرع',
    'critical': 'حرجة جداً',
    'medium': 'متوسطة الخطورة',
    'minor': 'بسيطة / إرشادية',
    'open': 'مفتوحة / غير معالجة',
    'in_progress': 'قيد المعالجة',
    'closed': 'مغلقة / تم الإصلاح',
    'routine': 'تفتيش دوري معتاد',
    'license_renewal': 'زيارة تجديد الرخصة',
    'emergency': 'زيارة طارئة / مفاجئة',
    'follow_up': 'زيارة متابعة وتدقيق للتحقق',
    'scheduled': 'مجدولة',
    'completed': 'مكتملة',
    'cancelled': 'ملغاة',
    'overdue': 'متأخرة عن الموعد',
    'arabic_btn': 'العربية',
    'english_btn': 'English',
    'preferred_notifications': 'قنوات الإشعار المفضلة',
    'save': 'حفظ الإعدادات',
    'findings_rate': 'توزيع المخالفات حسب درجة الخطورة',
    'closure_speed': 'حالة معالجة وإغلاق المخالفات'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>('ar');
  const [dir, setDir] = useState<'ltr' | 'rtl'>('rtl');

  useEffect(() => {
    // Read from localStorage if available
    const savedLocale = localStorage.getItem('nudhur_locale') as Locale;
    if (savedLocale === 'en' || savedLocale === 'ar') {
      setLocale(savedLocale);
      setDir(savedLocale === 'ar' ? 'rtl' : 'ltr');
      document.documentElement.dir = savedLocale === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = savedLocale;
    } else {
      // Default to Arabic for Mumtaz Pro context
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    }
  }, []);

  const toggleLanguage = () => {
    const newLocale: Locale = locale === 'ar' ? 'en' : 'ar';
    setLocale(newLocale);
    const newDir = newLocale === 'ar' ? 'rtl' : 'ltr';
    setDir(newDir);
    localStorage.setItem('nudhur_locale', newLocale);
    document.documentElement.dir = newDir;
    document.documentElement.lang = newLocale;
  };

  const t = (key: string): string => {
    return translations[locale][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, dir, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
