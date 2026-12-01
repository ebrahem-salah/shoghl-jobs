'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Users, 
  UserCheck, 
  UserX, 
  Search, 
  Filter, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw,
  LogOut,
  Calendar,
  Lock,
  Unlock,
  ShieldAlert,
  Palette,
  ShoppingBag,
  Save,
  MessageSquare,
  Globe,
  DollarSign,
  Clock,
  Radio,
  Sparkles,
  Send,
  Building2,
  Mail,
  ExternalLink,
  Gift
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageToggle from '@/components/LanguageToggle';

interface AdminUser {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin';
  isBlocked: boolean;
  avatar?: string;
  createdAt: string;
}

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  adminUsers: number;
  newUsers: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'settings' | 'orders' | 'cron' | 'outreach'>('users');
  const [cronLoading, setCronLoading] = useState(false);
  const [cronResult, setCronResult] = useState<any>(null);

  // B2B Company Outreach & Pending Jobs State
  const [companiesList, setCompaniesList] = useState<any[]>([]);
  const [pendingJobsList, setPendingJobsList] = useState<any[]>([]);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [customInvite, setCustomInvite] = useState({ companyName: '', email: '' });
  const [invitedEmails, setInvitedEmails] = useState<Record<string, boolean>>({});
  const [batchListText, setBatchListText] = useState('');
  const [batchResults, setBatchResults] = useState<any[]>([]);
  const [batchSending, setBatchSending] = useState(false);

  // Stats & Users State
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Settings State
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [siteSettings, setSiteSettings] = useState({
    siteName: 'منصتي الذكية',
    siteNameEn: 'My SaaS Platform',
    siteDescription: 'منصة سحابية متكاملة لتقديم الخدمات والمنتجات الرقمية',
    siteDescriptionEn: 'A full-stack cloud platform for digital services and commerce',
    primaryColor: '#2563eb',
    secondaryColor: '#4f46e5',
    contactEmail: 'careers@suezjobs.com',
    contactPhone: '',
    whatsappNumber: '',
    currency: 'ج.م',
  });

  // Orders State
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Trigger Cron Sync Manually
  const handleTriggerSync = async () => {
    setCronLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/cron/sync-jobs?slot=manual&key=shoghl-cron-secret-2026');
      const data = await res.json();
      if (data.success) {
        setCronResult(data.result);
        setMessage({
          text: `تم اكتمال دورة السحب والنشر بنجاح! تم إضافة ${data.result?.newJobsAdded || 0} وظيفة جديدة وبثها للقنوات.`,
          type: 'success',
        });
      } else {
        setMessage({ text: data.message || 'فشل تشغيل دورة السحب', type: 'error' });
      }
    } catch (err: any) {
      setMessage({ text: err.message || 'حدث خطأ في الاتصال', type: 'error' });
    } finally {
      setCronLoading(false);
    }
  };

  // Load B2B Outreach Companies & Pending Jobs
  const loadOutreachData = async () => {
    setOutreachLoading(true);
    try {
      const res = await fetch('/api/admin/outreach');
      const data = await res.json();
      if (data.success) {
        setCompaniesList(data.companies || []);
        setPendingJobsList(data.pendingJobs || []);
      }
    } catch (e) {
      console.error('Failed to load outreach data', e);
    } finally {
      setOutreachLoading(false);
    }
  };

  // Invite a directory company via official free email
  const handleInviteCompany = async (companyId: string, companyName: string, email: string) => {
    setActionLoading(`invite-${companyId}`);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'invite_company', companyName, email }),
      });
      const data = await res.json();
      if (data.success) {
        setInvitedEmails((prev) => ({ ...prev, [email]: true }));
        setMessage({ text: data.message, type: 'success' });
      } else {
        setMessage({ text: data.message || 'فشل إرسال الدعوة.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالخادم.', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  // Invite any custom company email
  const handleInviteCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInvite.companyName || !customInvite.email) return;
    setActionLoading('invite-custom');
    setMessage(null);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'invite_custom',
          companyName: customInvite.companyName,
          email: customInvite.email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: data.message, type: 'success' });
        setCustomInvite({ companyName: '', email: '' });
      } else {
        setMessage({ text: data.message || 'فشل إرسال الدعوة.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالخادم.', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  // Personalized Batch Outreach Campaign (addresses every company by its own name)
  const handleBatchInvite = async (scope: 'suez' | 'all' | 'custom_list') => {
    setMessage(null);
    setBatchResults([]);

    let customList: Array<{ companyName: string; email: string }> = [];
    if (scope === 'custom_list') {
      customList = batchListText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          // Support comma, semicolon, tab, or pipe separators: "Company Name, email@domain.com"
          const parts = line.split(/[,;\t|]+/).map((p) => p.trim());
          if (parts.length >= 2) {
            return { companyName: parts[0], email: parts[parts.length - 1] };
          }
          // Fallback: if single email only, extract domain name cleanly
          const emailMatch = line.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
          if (emailMatch) {
            const email = emailMatch[0];
            const namePart = line.replace(email, '').trim() || email.split('@')[1]?.split('.')[0] || 'شركتكم الموقرة';
            return { companyName: namePart, email };
          }
          return { companyName: '', email: '' };
        })
        .filter((x) => x.companyName && x.email);

      if (customList.length === 0) {
        setMessage({
          text: 'يرجى إدخال قائمة الشركات بصيغة: اسم الشركة, الإيميل (سطر لكل شركة).',
          type: 'error',
        });
        return;
      }
    }

    setBatchSending(true);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'invite_batch', scope, customList }),
      });
      const data = await res.json();
      if (data.results) {
        setBatchResults(data.results);
        const sentMap: Record<string, boolean> = {};
        data.results.forEach((r: any) => {
          if (r.success) sentMap[r.email] = true;
        });
        setInvitedEmails((prev) => ({ ...prev, ...sentMap }));
      }
      setMessage({
        text: data.message || 'تم تنفيذ الحملة المخصصة.',
        type: data.success ? 'success' : 'error',
      });
    } catch (e) {
      setMessage({ text: 'حدث خطأ أثناء تنفيذ الحملة الجماعية.', type: 'error' });
    } finally {
      setBatchSending(false);
    }
  };

  // Approve or Reject Pending Employer Job
  const handleReviewJob = async (jobId: string, decision: 'approve_job' | 'reject_job') => {
    setActionLoading(`review-${jobId}`);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/outreach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: decision, jobId, broadcast: true }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: data.message, type: 'success' });
        loadOutreachData();
      } else {
        setMessage({ text: data.message || 'فشلت العملية.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالخادم.', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  // Build 1-click free WhatsApp invitation link for any company phone
  const getWhatsAppInviteLink = (phoneOrWhatsapp: string, companyName: string) => {
    let cleaned = (phoneOrWhatsapp || '').replace(/\D/g, '');
    if (cleaned.startsWith('01') && cleaned.length === 11) {
      cleaned = `2${cleaned}`;
    } else if (cleaned.startsWith('0') && cleaned.length >= 9) {
      cleaned = `2${cleaned}`;
    }
    const text =
      `السلام عليكم ورحمة الله وبركاته، السادة فريق الموارد البشرية في (${companyName}) 🌸\n\n` +
      `معكم إدارة *منصة شُغل للتوظيف*.\n` +
      `يسعدنا دعوتكم للإعلان عن كافة شواغركم الوظيفية عبر منصتنا *مجاناً بالكامل 100%* بدون أي رسوم أو عمولات.\n\n` +
      `✨ *مميزات النشر المجاني لكم:*\n` +
      `• ظهور الوظائف في محرك البحث Google Jobs.\n` +
      `• بث مباشر عبر صفحتنا على فيسبوك وقناة تليجرام المتخصصة.\n` +
      `• استلام السير الذاتية (CV) مباشرة على إيميلكم أو رقمكم بدون وسطاء.\n\n` +
      `🔗 *لإضافة وظيفتكم مجاناً في دقيقتين:*\n` +
      `https://jobs.ebnywep.com/employers\n\n` +
      `أو يمكنكم إرسال تفاصيل الوظيفة هنا ليتولى فريقنا نشرها لكم فوراً بالمجان. نسعد بشراكتكم!`;
    return `https://wa.me/${cleaned}?text=${encodeURIComponent(text)}`;
  };

  // 1. Verify Admin Session
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.authenticated || data.user?.role !== 'admin') {
          router.push('/dashboard');
        } else {
          setCurrentUser(data.user);
          loadDashboardData();
          loadSiteSettings();
          loadOutreachData();
        }
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  // 2. Fetch Stats & Users
  const loadDashboardData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch(`/api/admin/users?search=${encodeURIComponent(search)}&role=${filterRole}&status=${filterStatus}`),
      ]);

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();

      if (statsData.success) setStats(statsData.stats);
      if (usersData.success) setUsers(usersData.users);
    } catch (e) {
      console.error(e);
    }
  };

  // 3. Fetch Settings
  const loadSiteSettings = async () => {
    try {
      setSettingsLoading(true);
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSiteSettings({
          siteName: data.settings.siteName || '',
          siteNameEn: data.settings.siteNameEn || '',
          siteDescription: data.settings.siteDescription || '',
          siteDescriptionEn: data.settings.siteDescriptionEn || '',
          primaryColor: data.settings.primaryColor || '#2563eb',
          secondaryColor: data.settings.secondaryColor || '#4f46e5',
          contactEmail: data.settings.contactEmail || '',
          contactPhone: data.settings.contactPhone || '',
          whatsappNumber: data.settings.whatsappNumber || '',
          currency: data.settings.currency || 'ر.س',
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSettingsLoading(false);
    }
  };

  // 4. Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteSettings),
      });

      const data = await res.json();
      if (data.success) {
        setMessage({ text: data.message || 'تم حفظ الإعدادات وتطبيق الألوان بنجاح! ✨', type: 'success' });
        // Update live CSS variables immediately
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--brand-primary', siteSettings.primaryColor);
          document.documentElement.style.setProperty('--brand-secondary', siteSettings.secondaryColor);
        }
      } else {
        setMessage({ text: data.message || 'فشل حفظ الإعدادات.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالسيرفر.', type: 'error' });
    } finally {
      setSettingsSaving(false);
    }
  };

  // 5. Load Orders
  const loadOrders = async () => {
    try {
      setOrdersLoading(true);
      const res = await fetch('/api/orders');
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders();
    }
  }, [activeTab]);

  useEffect(() => {
    if (currentUser?.role === 'admin' && activeTab === 'users') {
      const delay = setTimeout(() => {
        fetch(`/api/admin/users?search=${encodeURIComponent(search)}&role=${filterRole}&status=${filterStatus}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.success) setUsers(data.users);
          });
      }, 300);
      return () => clearTimeout(delay);
    }
  }, [search, filterRole, filterStatus, currentUser, activeTab]);

  const handleToggleBlock = async (userId: string, currentBlocked: boolean) => {
    setActionLoading(`block-${userId}`);
    try {
      const res = await fetch(`/api/admin/users/${userId}/block`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBlocked: !currentBlocked }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: data.message, type: 'success' });
        loadDashboardData();
      } else {
        setMessage({ text: data.message || 'فشلت العملية.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالخادم.', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    setActionLoading(`role-${userId}`);
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage({ text: data.message, type: 'success' });
        loadDashboardData();
      } else {
        setMessage({ text: data.message || 'فشلت العملية.', type: 'error' });
      }
    } catch (e) {
      setMessage({ text: 'خطأ في الاتصال بالخادم.', type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xs font-bold text-slate-500">
        جاري التحقق من صلاحيات المدير...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      
      {/* Top Navbar */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="font-black text-slate-900 dark:text-white text-base">لوحة تحكم المدير العام</span>
              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-2 py-0.5 rounded-full mr-2">
                Admin Panel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 px-3 py-2 rounded-xl transition-colors bg-slate-100 dark:bg-slate-800"
            >
              العودة لحسابي
            </Link>
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors cursor-pointer"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Banner Alert Message */}
        {message && (
          <div
            className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between border ${
              message.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 text-rose-800 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
              <span>{message.text}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-xs opacity-60 hover:opacity-100 cursor-pointer">✕</button>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>إدارة المستخدمين</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>هوية وألوان الموقع</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>الطلبات والمبيعات</span>
          </button>

          <button
            onClick={() => setActiveTab('cron')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 ${
              activeTab === 'cron'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Clock className="w-4 h-4 text-emerald-500" />
            <span>مجدول السحب الآلي (9 ص و 5 م)</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('outreach');
              loadOutreachData();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer shrink-0 ${
              activeTab === 'outreach'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Building2 className="w-4 h-4 text-amber-500" />
            <span>دعوة الشركات والمراجعة (مجاناً)</span>
            {pendingJobsList.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white">
                {pendingJobsList.length}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: USERS */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">إجمالي المستخدمين</span>
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {stats?.totalUsers ?? '...'}
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">قاعدة بيانات كاملة</span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">الحسابات النشطة</span>
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-600 mt-2">
                  {stats?.activeUsers ?? '...'}
                </div>
                <span className="text-[11px] text-slate-400 block mt-1">غير محظورة</span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">الحسابات المحظورة</span>
                  <UserX className="w-5 h-5 text-rose-600" />
                </div>
                <div className="text-2xl font-black text-rose-600 mt-2">
                  {stats?.blockedUsers ?? '...'}
                </div>
                <span className="text-[11px] text-rose-500 font-semibold block mt-1">تم إيقاف دخولها</span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">المدراء (Admins)</span>
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="text-2xl font-black text-indigo-600 mt-2">
                  {stats?.adminUsers ?? '...'}
                </div>
                <span className="text-[11px] text-indigo-500 block mt-1">صلاحيات كاملة</span>
              </div>
            </div>

            {/* Users Table Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">إدارة حسابات المستخدمين</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">البحث، تعديل الصلاحيات، وحظر الحسابات المسيئة</p>
                </div>

                <div className="relative max-w-xs w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ابحث بالاسم أو البريد..."
                    className="w-full pr-10 pl-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs font-bold">
                <span className="text-slate-400 text-[11px] flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> الفلاتر:
                </span>
                <button
                  onClick={() => { setFilterStatus('all'); setFilterRole('all'); }}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    filterStatus === 'all' && filterRole === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setFilterStatus('active')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    filterStatus === 'active'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  النشطين فقط
                </button>
                <button
                  onClick={() => setFilterStatus('blocked')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    filterStatus === 'blocked'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  المحظورين
                </button>
                <button
                  onClick={() => setFilterRole('admin')}
                  className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                    filterRole === 'admin'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  المدراء (Admins)
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                      <th className="py-3 px-3">المستخدم</th>
                      <th className="py-3 px-3">البريد الإلكتروني</th>
                      <th className="py-3 px-3">الصلاحية</th>
                      <th className="py-3 px-3">الحالة</th>
                      <th className="py-3 px-3">تاريخ الانضمام</th>
                      <th className="py-3 px-3 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3 flex items-center gap-2.5">
                          {u.avatar ? (
                            <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                              {u.firstName?.[0] || 'U'}
                            </div>
                          )}
                          <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                        </td>
                        <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-mono text-[11px]">{u.email}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            u.role === 'admin'
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}>
                            {u.role === 'admin' ? 'مدير عام' : 'مستخدم'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            u.isBlocked
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                              : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          }`}>
                            {u.isBlocked ? 'محظور' : 'نشط'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-400 text-[11px]">
                          {new Date(u.createdAt).toLocaleDateString('ar-EG')}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleToggleRole(u.id, u.role)}
                              disabled={actionLoading === `role-${u.id}`}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                              title="تبديل الصلاحية"
                            >
                              {u.role === 'admin' ? 'تنزيل لمستخدم' : 'ترقية لمدير'}
                            </button>
                            <button
                              onClick={() => handleToggleBlock(u.id, u.isBlocked)}
                              disabled={actionLoading === `block-${u.id}`}
                              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                u.isBlocked
                                  ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                  : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                              }`}
                              title={u.isBlocked ? 'فك الحظر' : 'حظر الحساب'}
                            >
                              {u.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          لا توجد نتائج تطابق شروط البحث.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BRANDING & THEME SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-blue-600" />
                <span>إعدادات هوية وألوان الموقع (Branding & Theme)</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                خصص ألوان موقع العميل، اسمه بالعربية والإنجليزية، وأرقام التواصل بضغطة زر.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800">
              
              {/* Site Name AR */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  اسم المنصة أو المتجر (بالعربية) *
                </label>
                <input
                  type="text"
                  value={siteSettings.siteName}
                  onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                />
              </div>

              {/* Site Name EN */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  اسم المنصة بالإنجليزية (English Name)
                </label>
                <input
                  type="text"
                  value={siteSettings.siteNameEn}
                  onChange={(e) => setSiteSettings({ ...siteSettings, siteNameEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                  dir="ltr"
                />
              </div>

              {/* Primary Color Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>اللون الرئيسي للبراند (Primary Color) *</span>
                  <span className="font-mono text-[10px] text-slate-400">{siteSettings.primaryColor}</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={siteSettings.primaryColor}
                    onChange={(e) => setSiteSettings({ ...siteSettings, primaryColor: e.target.value })}
                    className="w-12 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={siteSettings.primaryColor}
                    onChange={(e) => setSiteSettings({ ...siteSettings, primaryColor: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                    dir="ltr"
                  />
                  <div 
                    className="w-10 h-10 rounded-xl shadow-xs border border-black/10 shrink-0" 
                    style={{ backgroundColor: siteSettings.primaryColor }}
                    title="معاينة اللون"
                  />
                </div>
              </div>

              {/* Secondary Color Picker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>اللون الثانوي (Secondary Color)</span>
                  <span className="font-mono text-[10px] text-slate-400">{siteSettings.secondaryColor}</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={siteSettings.secondaryColor}
                    onChange={(e) => setSiteSettings({ ...siteSettings, secondaryColor: e.target.value })}
                    className="w-12 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={siteSettings.secondaryColor}
                    onChange={(e) => setSiteSettings({ ...siteSettings, secondaryColor: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                    dir="ltr"
                  />
                  <div 
                    className="w-10 h-10 rounded-xl shadow-xs border border-black/10 shrink-0" 
                    style={{ backgroundColor: siteSettings.secondaryColor }}
                    title="معاينة اللون"
                  />
                </div>
              </div>

              {/* WhatsApp Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  رقم الواتساب للطلبات المباشرة (مع كود الدولة) *
                </label>
                <input
                  type="text"
                  value={siteSettings.whatsappNumber}
                  onChange={(e) => setSiteSettings({ ...siteSettings, whatsappNumber: e.target.value })}
                  placeholder="201096986091"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                  dir="ltr"
                />
              </div>

              {/* Default Currency */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  العملة الافتراضية
                </label>
                <select
                  value={siteSettings.currency}
                  onChange={(e) => setSiteSettings({ ...siteSettings, currency: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="ر.س">ريال سعودي (ر.س)</option>
                  <option value="ج.م">جنيه مصري (ج.م)</option>
                  <option value="د.إ">درهم إماراتي (د.إ)</option>
                  <option value="USD">دولار أمريكي (USD $)</option>
                  <option value="د.ك">دينار كويتي (د.ك)</option>
                </select>
              </div>

              {/* Contact Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  البريد الإلكتروني للدعم الفني
                </label>
                <input
                  type="email"
                  value={siteSettings.contactEmail}
                  onChange={(e) => setSiteSettings({ ...siteSettings, contactEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                  dir="ltr"
                />
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  رقم الهاتف المباشر
                </label>
                <input
                  type="text"
                  value={siteSettings.contactPhone}
                  onChange={(e) => setSiteSettings({ ...siteSettings, contactPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                  dir="ltr"
                />
              </div>

            </div>

            {/* Submit Button */}
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={settingsSaving}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{settingsSaving ? 'جاري حفظ الإعدادات...' : 'حفظ إعدادات الهوية والألوان'}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-emerald-600" />
                  <span>إدارة الطلبات والمبيعات (Orders)</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  طلبات الشراء الواردة عبر المتجر والواتساب
                </p>
              </div>

              <button
                onClick={loadOrders}
                disabled={ordersLoading}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="تحديث الطلبات"
              >
                <RefreshCw className={`w-4 h-4 ${ordersLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                    <th className="py-3 px-3">رقم الطلب</th>
                    <th className="py-3 px-3">العميل</th>
                    <th className="py-3 px-3">الهاتف</th>
                    <th className="py-3 px-3">إجمالي الطلب</th>
                    <th className="py-3 px-3">طريقة الدفع</th>
                    <th className="py-3 px-3">حالة الطلب</th>
                    <th className="py-3 px-3">تاريخ الطلب</th>
                    <th className="py-3 px-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                  {orders.map((ord: any) => (
                    <tr key={ord._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                        #{ord.orderNumber}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                        {ord.customerName}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]" dir="ltr">
                        {ord.customerPhone}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-600">
                        {ord.total} {siteSettings.currency}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {ord.paymentMethod === 'whatsapp' ? 'واتساب' : ord.paymentMethod}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px]">
                        {new Date(ord.createdAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <a
                          href={`https://wa.me/${ord.customerPhone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>واتساب</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">
                        لا توجد طلبات مسجلة بعد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: AUTOMATED CRON SCHEDULER */}
        {activeTab === 'cron' && (
          <div className="space-y-6">
            {/* Header Card */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-black text-slate-900 dark:text-white">
                        مجدول سحب وبث الوظائف التلقائي
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <Radio className="w-3 h-3 animate-pulse" />
                        نشط ويعمل
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      سحب وظائف السويس والعين السخنة ونشرها آلياً مرتين يومياً: الساعة 9:00 صباحاً و 5:00 مساءً.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTriggerSync}
                  disabled={cronLoading}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${cronLoading ? 'animate-spin' : ''}`} />
                  <span>{cronLoading ? 'جاري السحب والبث الآن...' : 'سحب ونشر الوظائف الآن (يدوياً)'}</span>
                </button>
              </div>

              {/* Schedule Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-bold text-xs">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <span>مواعيد التشغيل اليومية</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      🌅 09:00 صباحاً (دورة الصباح)
                    </div>
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      🌇 05:00 مساءً (دورة المساء)
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-2">بتوقيت القاهرة (مصر)</span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-bold text-xs">
                    <Send className="w-4 h-4 text-emerald-500" />
                    <span>قنوات البث التلقائي المرتبطة</span>
                  </div>
                  <div className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span>صفحة فيسبوك: وظائف واعلانات السويس</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      <span>تليجرام: جروب وظائف واعلانات السويس</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                      <span>واتساب: بث المجموعة الآلي</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-bold text-xs">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>حماية ومنع التكرار (Anti-Spam)</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    يفحص النظام قاعدة البيانات ويتأكد من عدم تكرار أي وظيفة سبق نشرها، مع تنسيق إيميل الـ HR وأزرار التقديم المباشر.
                  </p>
                </div>
              </div>

              {/* API Endpoint for external cron */}
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  رابط الاستدعاء الخارجي المباشر (Webhook API):
                </span>
                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-2.5 rounded-xl font-mono text-[11px] text-slate-800 dark:text-slate-200 select-all overflow-x-auto">
                  <span>GET /api/cron/sync-jobs?key=shoghl-cron-secret-2026</span>
                </div>
              </div>
            </div>

            {/* Results Box if Available */}
            {cronResult && (
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-xs">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>نتائج آخر دورة سحب وبث:</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                  <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                    <span className="text-[11px] text-slate-400 block">الوقت</span>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {new Date(cronResult.timestamp).toLocaleTimeString('ar-EG')}
                    </span>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">
                    <span className="text-[11px] text-slate-400 block">شواغر تم فحصها</span>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {cronResult.jobsScanned} وظيفة
                    </span>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
                    <span className="text-[11px] text-emerald-600 block">وظائف جديدة أضيفت</span>
                    <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                      {cronResult.newJobsAdded} وظيفة
                    </span>
                  </div>
                  <div className="bg-blue-50 dark:bg-blue-950/40 p-3 rounded-xl">
                    <span className="text-[11px] text-blue-600 block">تم نشرها على القنوات</span>
                    <span className="text-xs font-black text-blue-700 dark:text-blue-400">
                      {cronResult.broadcastsSucceeded} قناة
                    </span>
                  </div>
                </div>

                {cronResult.jobs && cronResult.jobs.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
                      الوظائف الجديدة التي تم بثها:
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {cronResult.jobs.map((j: any) => (
                        <li key={j.code} className="flex items-center gap-2">
                          <span className="text-emerald-600 font-bold">#{j.code}</span>
                          <span>{j.title}</span>
                          <span className="text-slate-400">({j.company})</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: B2B COMPANY OUTREACH & PENDING EMPLOYER JOBS */}
        {activeTab === 'outreach' && (
          <div className="space-y-6">
            {/* Section 1: Pending Jobs Submitted by Companies/Schools */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span>وظائف الشركات بانتظار المراجعة والنشر ({pendingJobsList.length})</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    الوظائف المرسلة مجاناً من الشركات عبر صفحة <Link href="/employers" className="text-emerald-600 underline font-bold">/employers</Link>. بمجرد الموافقة يتم نشرها وبثها فوراً لفيسبوك وتليجرام.
                  </p>
                </div>
                <button
                  onClick={loadOutreachData}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer self-start"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${outreachLoading ? 'animate-spin' : ''}`} />
                  <span>تحديث القائمة</span>
                </button>
              </div>

              {pendingJobsList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                  لا توجد وظائف جديدة مرسلة بانتظار المراجعة حالياً.
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingJobsList.map((pj: any) => (
                    <div
                      key={pj._id}
                      className="p-4 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                            #{pj.code}
                          </span>
                          <h3 className="text-sm font-black text-slate-900 dark:text-white">{pj.title}</h3>
                        </div>
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                          {pj.company} • {pj.city} {pj.district ? `(${pj.district})` : ''} • {pj.category}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-2">{pj.description}</p>
                        <div className="text-[11px] text-slate-500 flex items-center gap-3 pt-1">
                          {pj.emailContact && <span>📧 {pj.emailContact}</span>}
                          {pj.whatsappContact && <span>📱 {pj.whatsappContact}</span>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleReviewJob(pj._id, 'approve_job')}
                          disabled={actionLoading === `review-${pj._id}`}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50"
                        >
                          ✅ موافقة ونشر + بث
                        </button>
                        <button
                          onClick={() => handleReviewJob(pj._id, 'reject_job')}
                          disabled={actionLoading === `review-${pj._id}`}
                          className="px-3 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                        >
                          رفض
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section 2: Quick Invite Custom Company Email */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <Gift className="w-5 h-5 text-emerald-600" />
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  دعوة سريعة لأي شركة أو مدرسة جديدة (بريد إلكتروني)
                </h2>
              </div>
              <form onSubmit={handleInviteCustom} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={customInvite.companyName}
                  onChange={(e) => setCustomInvite({ ...customInvite, companyName: e.target.value })}
                  placeholder="اسم الشركة أو المدرسة..."
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
                />
                <input
                  type="email"
                  required
                  value={customInvite.email}
                  onChange={(e) => setCustomInvite({ ...customInvite, email: e.target.value })}
                  placeholder="بريد الـ HR أو التوظيف..."
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium"
                />
                <button
                  type="submit"
                  disabled={actionLoading === 'invite-custom'}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Mail className="w-4 h-4" />
                  <span>{actionLoading === 'invite-custom' ? 'جاري الإرسال...' : 'إرسال دعوة النشر المجاني'}</span>
                </button>
              </form>
            </div>

            {/* Section 2.5: Personalized Batch Outreach Campaign */}
            <div className="bg-gradient-to-br from-emerald-50/80 to-white dark:from-emerald-950/30 dark:to-slate-900 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-xs space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-200/60 dark:border-emerald-800/40 pb-4">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Send className="w-5 h-5 text-emerald-600" />
                    <span>حملة مراسلة جماعية مخصصة (مخاطبة كل شركة باسمها)</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    يرسل النظام لكل شركة بريداً إلكترونياً مستقلاً باسمها في العنوان والمحتوى (مع فاصل زمني آمن لحماية بريد Zoho من الحظر).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={batchSending}
                    onClick={() => handleBatchInvite('suez')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {batchSending ? 'جاري الإرسال...' : '⚓ إرسال لكل شركات السويس'}
                  </button>
                  <button
                    type="button"
                    disabled={batchSending}
                    onClick={() => handleBatchInvite('all')}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 text-white dark:text-slate-900 text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {batchSending ? 'جاري الإرسال...' : '🇪🇬 إرسال لكل شركات الدليل بمصر'}
                  </button>
                </div>
              </div>

              {/* Paste Custom List */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  أو الصق قائمة شركات جديدة (كل شركة في سطر بصيغة: <span className="font-mono text-emerald-700 dark:text-emerald-400">اسم الشركة, الإيميل</span>):
                </label>
                <textarea
                  rows={4}
                  value={batchListText}
                  onChange={(e) => setBatchListText(e.target.value)}
                  placeholder={"مدارس النيل الدولية, hr@nile-schools.edu.eg\nشركة السويدي إلكتريك, recruitment@elsewedy.com\nبنك CIB مصر, careers@cibeg.com"}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    * الحد الآمن: حتى 40 شركة في الحملة الواحدة، بفاصل 1.2 ثانية بين كل رسالة.
                  </span>
                  <button
                    type="button"
                    disabled={batchSending || !batchListText.trim()}
                    onClick={() => handleBatchInvite('custom_list')}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    {batchSending ? 'جاري إرسال الحملة...' : '🚀 بدء الإرسال المخصص للقائمة'}
                  </button>
                </div>
              </div>

              {/* Live Campaign Results */}
              {batchResults.length > 0 && (
                <div className="pt-4 border-t border-emerald-200/60 dark:border-emerald-800/40">
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 mb-2">
                    تقرير الحملة ({batchResults.filter((r) => r.success).length} نجح / {batchResults.filter((r) => !r.success).length} فشل):
                  </h3>
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {batchResults.map((r, idx) => (
                      <div
                        key={idx}
                        className={`px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 ${
                          r.success
                            ? 'bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-100/70 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
                        }`}
                      >
                        <span className="font-bold truncate">
                          {r.success ? '✅' : '❌'} {r.companyName} ({r.email})
                        </span>
                        {r.error && <span className="text-[10px] opacity-80 shrink-0">{r.error}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Directory Companies Outreach List */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="mb-5">
                <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <span>دعوة شركات ومصانع الدليل ({companiesList.length} شركة)</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  ادعُ كبرى الشركات والمصانع للإعلان عن وظائفها مجاناً بالكامل بنقرة زر واحدة (عبر الإيميل أو واتساب).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companiesList.map((comp: any) => {
                  const hasSent = Boolean(comp.email && invitedEmails[comp.email]);
                  return (
                    <div
                      key={comp._id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                            {comp.logo || '🏢'}
                          </span>
                          <div>
                            <h3 className="text-xs font-black text-slate-900 dark:text-white">{comp.name}</h3>
                            <p className="text-[11px] text-slate-500">{comp.industry} • {comp.district}</p>
                            {comp.email && (
                              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-mono block mt-0.5">
                                {comp.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                        {comp.email ? (
                          <button
                            onClick={() => handleInviteCompany(comp._id, comp.name, comp.email)}
                            disabled={actionLoading === `invite-${comp._id}`}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${
                              hasSent
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>
                              {actionLoading === `invite-${comp._id}`
                                ? 'جاري الإرسال...'
                                : hasSent
                                ? 'تم إرسال الدعوة ✓'
                                : 'إرسال دعوة إيميل (مجاناً)'}
                            </span>
                          </button>
                        ) : (
                          <span className="flex-1 text-center text-[11px] text-slate-400 py-2">لا يوجد إيميل مسجل</span>
                        )}

                        {(comp.whatsapp || comp.phone) && (
                          <a
                            href={getWhatsAppInviteLink(comp.whatsapp || comp.phone, comp.name)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>واتساب</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
