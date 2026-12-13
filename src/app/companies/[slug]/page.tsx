'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Building2,
  MapPin,
  CheckCircle2,
  Briefcase,
  Phone,
  MessageSquare,
  Mail,
  Globe,
  ArrowRight,
  Sparkles,
  Users,
  Calendar,
  Share2,
  AlertCircle,
  Eye,
  ShieldCheck,
  Send,
} from 'lucide-react';
import JobCard from '@/components/JobCard';
import ThemeToggle from '@/components/ThemeToggle';
import { IJob, normalizeWhatsAppNumber } from '@/lib/jobHelpers';

interface ICompanyData {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  logo: string;
  coverImage?: string;
  industry: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  description: string;
  employeesCount: string;
  foundedYear: number;
  verified: boolean;
  featured: boolean;
  viewsCount: number;
  openJobsCount: number;
}

export default function CompanyDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [company, setCompany] = useState<ICompanyData | null>(null);
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchCompanyDetails = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/companies/${slug}`);
        const data = await res.json();
        if (data.success) {
          setCompany(data.company);
          setJobs(data.jobs || []);
        } else {
          setError(data.message || 'تعذر العثور على الشركة');
        }
      } catch (err: any) {
        setError(err.message || 'حدث خطأ أثناء تحميل بيانات الشركة');
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyDetails();
  }, [slug]);

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#3A604D] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-stone-500 font-bold">جاري تحميل بيانات الشركة والوظائف...</p>
        </div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white dark:bg-[#1B231F] rounded-3xl p-8 border border-stone-200 dark:border-[#2C3831] shadow-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-black text-stone-900 dark:text-white mb-2">عفواً، الشركة غير موجودة</h2>
          <p className="text-xs text-stone-500 mb-6">{error || 'لم نتمكن من العثور على هذا الملف بالدليل.'}</p>
          <Link
            href="/companies"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#3A604D] text-white text-xs font-bold"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة لدليل الشركات</span>
          </Link>
        </div>
      </div>
    );
  }

  const cleanWhatsapp = normalizeWhatsAppNumber(company.whatsapp);
  const hrWhatsappLink = cleanWhatsapp
    ? `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(`مرحباً قسم الموارد البشرية والتوظيف في ${company.name}، أود الاستفسار والتقديم على الوظائف الشاغرة لديكم.`)}`
    : '#';

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/companies"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>دليل الشركات</span>
            </Link>
            <span className="text-stone-300 dark:text-stone-700">/</span>
            <span className="text-xs font-black text-[#3A604D] dark:text-[#82C3A3] truncate max-w-[200px] sm:max-w-none">
              {company.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 dark:bg-[#1F2B24] hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? 'تم نسخ الرابط!' : 'مشاركة'}</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Profile Header */}
      <section className="py-10 md:py-14 bg-gradient-to-b from-[#EBF2ED]/60 via-[#FAF8F5] to-[#FAF8F5] dark:from-[#1A2520]/60 dark:via-[#131916] dark:to-[#131916] border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200/90 dark:border-[#2C3831] shadow-sm">
            
            <div className="flex items-start sm:items-center gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[#EEF5F1] dark:bg-[#202C25] border-2 border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-4xl sm:text-5xl shadow-md shrink-0">
                {company.logo || '🏢'}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-white tracking-tight">
                    {company.name}
                  </h1>
                  {company.verified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-900">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      شركة معتمدة
                    </span>
                  )}
                </div>

                {company.nameEn && (
                  <p className="text-sm font-semibold text-stone-400 mb-2">{company.nameEn}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 dark:text-stone-300 font-medium">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#F5F2EB] dark:bg-[#222B26]">
                    <MapPin className="w-3.5 h-3.5 text-[#3A604D]" />
                    {company.city} • {company.district}
                  </span>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#90CFA8] border border-[#D5E6DC] dark:border-[#2C4234]">
                    {company.industry}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              {company.email && (
                <a
                  href={`mailto:${company.email}?subject=${encodeURIComponent(`طلب توظيف / سيرة ذاتية - ${company.name}`)}`}
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white text-xs font-black shadow-md shadow-[#3A604D]/25 transition-all"
                  title="إرسال السيرة الذاتية لإدارة الموارد البشرية"
                >
                  <Mail className="w-4 h-4" />
                  <span>إرسال الـ CV (إيميل HR)</span>
                </a>
              )}

              {company.whatsapp && company.whatsapp.trim() !== '' && (
                <a
                  href={hrWhatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#2E7D59] hover:bg-[#26684A] active:scale-95 text-white text-xs font-black shadow-md shadow-[#2E7D59]/25 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>واتساب التوظيف</span>
                </a>
              )}

              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center p-3 rounded-2xl bg-stone-100 dark:bg-[#222E26] text-stone-600 dark:text-stone-300 hover:text-stone-900 transition-colors"
                  title="الموقع الرسمي للشركة"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>

          </div>

          {/* Key Facts bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs font-semibold">
            <div className="bg-white dark:bg-[#1B231F] rounded-2xl p-4 border border-stone-200/80 dark:border-[#2C3831] flex items-center gap-3">
              <Users className="w-5 h-5 text-[#3A604D]" />
              <div>
                <p className="text-[10px] text-stone-400 font-normal">حجم العمالة</p>
                <p className="text-stone-800 dark:text-white font-black">{company.employeesCount}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1B231F] rounded-2xl p-4 border border-stone-200/80 dark:border-[#2C3831] flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#C5A880]" />
              <div>
                <p className="text-[10px] text-stone-400 font-normal">سنة التأسيس</p>
                <p className="text-stone-800 dark:text-white font-black">{company.foundedYear}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1B231F] rounded-2xl p-4 border border-stone-200/80 dark:border-[#2C3831] flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-[#2E7D59]" />
              <div>
                <p className="text-[10px] text-stone-400 font-normal">الوظائف النشطة</p>
                <p className="text-stone-800 dark:text-white font-black">{jobs.length} وظائف شاغرة</p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#1B231F] rounded-2xl p-4 border border-stone-200/80 dark:border-[#2C3831] flex items-center gap-3">
              <Eye className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-[10px] text-stone-400 font-normal">المشاهدات</p>
                <p className="text-stone-800 dark:text-white font-black">{company.viewsCount} زيارة</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Details & Jobs Section */}
      <section className="py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: About & Location */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* About Card */}
            <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 border border-stone-200 dark:border-[#2C3831] shadow-xs">
              <h3 className="text-base font-black text-stone-900 dark:text-white mb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#3A604D]" />
                <span>عن الشركة</span>
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-normal">
                {company.description}
              </p>
            </div>

            {/* Address & Contact Card */}
            <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 border border-stone-200 dark:border-[#2C3831] shadow-xs">
              <h3 className="text-base font-black text-stone-900 dark:text-white mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#3A604D]" />
                <span>المقر والتواصل بالسويس</span>
              </h3>
              
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[11px] text-stone-400 block font-bold mb-0.5">العنوان الفعلي</span>
                  <p className="text-stone-800 dark:text-stone-200 font-medium">{company.address}</p>
                </div>

                {company.phone && (
                  <div>
                    <span className="text-[11px] text-stone-400 block font-bold mb-0.5">الهاتف</span>
                    <a href={`tel:${company.phone}`} className="text-[#3A604D] dark:text-[#82C3A3] font-bold">
                      {company.phone}
                    </a>
                  </div>
                )}

                <div>
                  <span className="text-[11px] text-stone-400 block font-bold mb-0.5">البريد الإلكتروني للتوظيف</span>
                  <a href={`mailto:${company.email}`} className="text-[#3A604D] dark:text-[#82C3A3] font-bold break-all">
                    {company.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Quick CV Card */}
            <div className="bg-gradient-to-br from-[#EEF5F1] to-[#E3EFE8] dark:from-[#17251E] dark:to-[#1C2F25] rounded-3xl p-6 border border-[#CCE0D5] dark:border-[#2E4738]">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#131916] flex items-center justify-center text-[#2E7D59] mb-3 shadow-xs">
                <Send className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-black text-stone-900 dark:text-white mb-1">
                هل تبحث عن فرصة بهذا الصرح؟
              </h4>
              <p className="text-xs text-stone-600 dark:text-stone-300 mb-4 leading-relaxed">
                أرسل سيرتك الذاتية (CV) ومجال تخصصك مباشرة لمسؤول التوظيف وسيتواصل معك عند فتح شواغر جديدة.
              </p>
              <a
                href={hrWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#2E7D59] hover:bg-[#25684A] text-white text-xs font-black shadow-xs transition-colors"
              >
                <span>إرسال CV عبر الواتساب</span>
              </a>
            </div>

          </div>

          {/* Right Column: Open Jobs */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-black text-stone-900 dark:text-white">
                  الوظائف الشاغرة المتاحة حالياً ({jobs.length})
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  تقديم فوري ومباشر على الواتساب مع الشركة بدون أي وسيط
                </p>
              </div>
            </div>

            {jobs.length === 0 ? (
              <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-10 text-center border border-stone-200 dark:border-[#2C3831]">
                <Briefcase className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto mb-3" />
                <h3 className="text-base font-black text-stone-800 dark:text-white mb-1">
                  لا توجد وظائف معلنة حالياً لهذه الشركة
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto mb-6">
                  يمكنك التواصل المباشر مع إدارة الموارد البشرية وإرسال السيرة الذاتية لتدخل قاعدة بيانات الكفاءات لديهم.
                </p>
                <a
                  href={hrWhatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#3A604D] text-white text-xs font-bold"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>تواصل مع HR الشركة</span>
                </a>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard key={job._id || job.code} job={job} />
                ))}
              </div>
            )}
          </div>

        </div>
      </section>

    </div>
  );
}
