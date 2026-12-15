'use client';

import { safeJsonLd } from '@/lib/safeJsonLd';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle,
  MessageSquare,
  ArrowRight,
  Share2,
  Building2,
  Sparkles,
  Bot,
  Zap,
  Mail,
  Copy,
  Check,
  ExternalLink,
  Clock,
} from 'lucide-react';
import {
  IJob,
  getWhatsAppJobApplyLink,
  getEmailJobApplyLink,
  formatJobTimeAgo,
  formatJobDateAr,
} from '@/lib/jobHelpers';

export default function JobDetailsPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();

  const [job, setJob] = useState<IJob | null>(null);
  const [relatedJobs, setRelatedJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetchJob = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/jobs/${slug}`);
        const data = await res.json();
        if (data.success) {
          setJob(data.job);
          setRelatedJobs(data.relatedJobs || []);
        } else {
          setError(data.message || 'الوظيفة غير موجودة');
        }
      } catch (err: any) {
        setError(err.message || 'فشل تحميل بيانات الوظيفة');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-[#3A604D] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-stone-500 font-bold">جاري تحميل تفاصيل الوظيفة...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] flex items-center justify-center p-4 text-center">
        <div className="max-w-md bg-white dark:bg-[#1B231F] p-8 rounded-3xl border border-stone-200 dark:border-[#2C3831] shadow-xl space-y-4">
          <Briefcase className="w-12 h-12 text-stone-400 mx-auto" />
          <h2 className="text-xl font-black text-stone-900 dark:text-white">عذراً، الوظيفة غير متاحة</h2>
          <p className="text-xs text-stone-500">{error || 'قد يكون تم إغلاق باب التقديم أو تم حذف الإعلان.'}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] text-white font-bold text-xs shadow-md"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة لكافة الوظائف</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasWhatsApp = Boolean(job.whatsappContact && job.whatsappContact.trim() !== '');
  const hasEmail = Boolean(job.emailContact && job.emailContact.trim() !== '');

  const whatsAppLink = hasWhatsApp
    ? getWhatsAppJobApplyLink(job.whatsappContact!, {
        code: job.code,
        title: job.title,
        company: job.company,
        city: job.city,
      })
    : '';

  const emailLink = hasEmail
    ? getEmailJobApplyLink(job.emailContact!, {
        code: job.code,
        title: job.title,
        company: job.company,
      })
    : '';

  const handleCopyEmail = () => {
    if (job.emailContact) {
      navigator.clipboard.writeText(job.emailContact);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    }
  };

  const salaryDisplay = job.hideSalary
    ? 'راتب تنافسي يحدد بالمقابلة'
    : job.salaryMin && job.salaryMax
    ? `${job.salaryMin.toLocaleString('ar-EG')} - ${job.salaryMax.toLocaleString('ar-EG')} ${job.currency}`
    : job.salaryMin
    ? `يبدأ من ${job.salaryMin.toLocaleString('ar-EG')} ${job.currency}`
    : 'راتب مجزي ومزايا';

  const shareText = encodeURIComponent(`فرصة عمل: ${job.title} في ${job.company} (${job.city})\nقدم الآن عبر الرابط:\n${typeof window !== 'undefined' ? window.location.href : ''}`);

  const jobSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || `${job.title} في شركة ${job.company} بمحافظة ${job.city}`,
    identifier: {
      '@type': 'PropertyValue',
      name: job.company,
      value: job.code,
    },
    datePosted: job.createdAt || new Date().toISOString(),
    validThrough: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
    employmentType: job.type === 'دوام جزئي' ? 'PART_TIME' : job.type === 'عقد مؤقت' ? 'CONTRACTOR' : 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company,
      logo: job.companyLogo || undefined,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.city,
        addressRegion: job.district || job.city,
        addressCountry: 'EG',
      },
    },
    baseSalary:
      !job.hideSalary && job.salaryMin
        ? {
            '@type': 'MonetaryAmount',
            currency: job.currency === 'ج.م' ? 'EGP' : job.currency || 'EGP',
            value: {
              '@type': 'QuantitativeValue',
              minValue: job.salaryMin,
              maxValue: job.salaryMax || job.salaryMin,
              unitText: 'MONTH',
            },
          }
        : undefined,
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      {/* Schema.org JobPosting for Google Jobs */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jobSchema) }}
      />
      
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 dark:text-stone-300 hover:text-[#3A604D] transition-colors">
            <ArrowRight className="w-4 h-4" />
            <span>العودة لجميع الوظائف</span>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/?text=${shareText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] text-stone-600 dark:text-stone-300 hover:text-[#2E7D59] hover:border-[#2E7D59] transition-colors"
              title="مشاركة عبر الواتساب"
            >
              <Share2 className="w-4 h-4" />
            </a>

            {hasEmail ? (
              <a
                href={emailLink}
                className="px-5 py-2.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] text-white font-black text-xs shadow-md shadow-[#3A604D]/20 transition-all flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                <span>إرسال السيرة الذاتية (HR)</span>
              </a>
            ) : hasWhatsApp ? (
              <a
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-2xl bg-[#2E7D59] hover:bg-[#378F67] text-white font-black text-xs shadow-md shadow-[#2E7D59]/20 transition-all flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>تقديم بالواتساب</span>
              </a>
            ) : job.applicationLink ? (
              <a
                href={job.applicationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] text-white font-black text-xs shadow-md shadow-[#3A604D]/20 transition-all flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>التقديم عبر رابط التوظيف</span>
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Details Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header Card */}
            <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-[#2C3831] shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#F4F1EA] dark:bg-[#232D28] border border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-3xl shadow-inner">
                    {job.companyLogo || '💼'}
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-[#E4EBE7] leading-snug">
                      {job.title}
                    </h1>
                    <p className="text-sm font-bold text-stone-600 dark:text-stone-300 mt-1">
                      {job.company}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-stone-400 bg-[#F5F2EB] dark:bg-[#232C27] px-3 py-1 rounded-xl">
                  #{job.code}
                </span>
              </div>

              {/* Meta Pills */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F2EB] dark:bg-[#222B26] font-semibold text-stone-700 dark:text-stone-300">
                  <MapPin className="w-4 h-4 text-[#3A604D] dark:text-[#82C3A3]" />
                  {job.city} {job.district ? `(${job.district})` : ''}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F2EB] dark:bg-[#222B26] font-semibold text-stone-700 dark:text-stone-300">
                  <Briefcase className="w-4 h-4 text-[#735A3D] dark:text-[#C5A880]" />
                  {job.type}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF5F1] dark:bg-[#1A2820] text-[#2E5E44] dark:text-[#82C3A3] font-bold border border-[#CCE0D5] dark:border-[#2E4738]">
                  {job.category}
                </span>
                {job.createdAt && (() => {
                  const age = formatJobTimeAgo(job.createdAt);
                  const dateAr = formatJobDateAr(job.createdAt);
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border ${
                        age.isFresh
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-[#F5F2EB] dark:bg-[#222B26] text-stone-600 dark:text-stone-300 border-stone-200 dark:border-[#2C3831]'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {age.label}
                        {dateAr ? ` (${dateAr})` : ''}
                      </span>
                    </span>
                  );
                })()}
                {job.urgent && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FDF2F0] dark:bg-[#2C1917] text-[#B34535] dark:text-[#E89284] font-bold border border-[#F2D1CB] dark:border-[#4A2521]">
                    <Zap className="w-3.5 h-3.5" />
                    توظيف عاجل
                  </span>
                )}
                {job.source === 'whatsapp_bot' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E7D59] dark:text-[#82C3A3] font-bold border border-[#CCE0D5] dark:border-[#2E4738]">
                    <Bot className="w-3.5 h-3.5" />
                    منشور عبر بوت واتساب
                  </span>
                )}
              </div>
            </div>

            {/* Description & Overview */}
            <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-[#2C3831] shadow-xs space-y-4">
              <h2 className="text-base font-black text-stone-900 dark:text-[#E4EBE7] flex items-center gap-2">
                <span>وصف الوظيفة والمهام المطلوبة</span>
              </h2>
              <div className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>

            {/* Requirements */}
            {job.requirements && job.requirements.length > 0 && (
              <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-[#2C3831] shadow-xs space-y-4">
                <h2 className="text-base font-black text-stone-900 dark:text-[#E4EBE7]">
                  المؤهلات والشروط
                </h2>
                <div className="space-y-2.5">
                  {job.requirements.map((req, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                      <CheckCircle className="w-4 h-4 text-[#2E7D59] shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {job.benefits && job.benefits.length > 0 && (
              <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 sm:p-8 border border-stone-200 dark:border-[#2C3831] shadow-xs space-y-4">
                <h2 className="text-base font-black text-stone-900 dark:text-[#E4EBE7]">
                  المزايا والحوافز
                </h2>
                <div className="space-y-2.5">
                  {job.benefits.map((ben, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                      <Sparkles className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                      <span>{ben}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Sidebar Action Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6 sticky top-24">
            
            {/* Quick Apply Card */}
            <div className="bg-gradient-to-b from-[#F2F6F3] to-white dark:from-[#1E2923] dark:to-[#171F1B] rounded-3xl p-6 border border-[#CCE0D5] dark:border-[#2E4738] shadow-sm space-y-6">
              
              <div>
                <span className="text-[11px] font-bold text-stone-500 block mb-1">الراتب المتوقع</span>
                <div className="text-xl font-black text-[#2E7D59] dark:text-[#82C3A3]">
                  {salaryDisplay}
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-stone-200/80 dark:border-[#2A3930] text-xs text-stone-600 dark:text-stone-300">
                <div className="flex items-center justify-between">
                  <span className="text-stone-400">الخبرة المطلوبة:</span>
                  <span className="font-bold text-stone-900 dark:text-white">{job.experienceLevel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-400">نظام العمل:</span>
                  <span className="font-bold text-stone-900 dark:text-white">{job.type}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-400">طريقة التقديم:</span>
                  <span className="font-bold text-[#3A604D] dark:text-[#82C3A3]">
                    {hasWhatsApp && hasEmail ? 'إيميل أو واتساب' : hasEmail ? 'البريد الإلكتروني للشركة' : hasWhatsApp ? 'واتساب جهة العمل' : 'عبر المنصة'}
                  </span>
                </div>
              </div>

              {/* Apply Actions */}
              <div className="space-y-3">
                {hasEmail && (
                  <div className="space-y-2">
                    <a
                      href={emailLink}
                      className="w-full py-4 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white font-black text-sm shadow-md shadow-[#3A604D]/25 transition-all flex items-center justify-center gap-2"
                    >
                      <Mail className="w-5 h-5" />
                      <span>إرسال السيرة الذاتية عبر الإيميل</span>
                    </a>

                    <div className="bg-stone-100 dark:bg-[#151D19] p-3 rounded-2xl border border-stone-200 dark:border-[#2C3831] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden text-xs">
                        <span className="text-stone-400 shrink-0">إيميل HR:</span>
                        <span className="font-mono font-bold text-stone-800 dark:text-stone-200 truncate select-all">
                          {job.emailContact}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="px-2.5 py-1 rounded-xl bg-white dark:bg-[#232E27] hover:bg-stone-50 border border-stone-200 dark:border-[#2E3C34] text-[11px] font-bold text-stone-700 dark:text-stone-300 transition-colors flex items-center gap-1 shrink-0"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2E7D59]" />
                            <span>تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-stone-400" />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[11px] text-center text-stone-500 dark:text-stone-400 leading-relaxed">
                      يُرجى إرفاق الـ CV وكتابة كود الوظيفة (<strong className="text-stone-800 dark:text-stone-200 font-mono">#{job.code}</strong>) في عنوان الإيميل.
                    </p>
                  </div>
                )}

                {hasWhatsApp && (
                  <div className="space-y-2">
                    <a
                      href={whatsAppLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 rounded-2xl bg-[#2E7D59] hover:bg-[#378F67] active:scale-95 text-white font-black text-sm shadow-md shadow-[#2E7D59]/20 transition-all flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-5 h-5" />
                      <span>تواصل مع HR الوظيفة عبر واتساب</span>
                    </a>
                    {!hasEmail && (
                      <p className="text-[11px] text-center text-stone-400 leading-relaxed">
                        ستفتح لك محادثة واتساب رسمية ومجهزة مسبقاً بكود الوظيفة لتسليم الـ CV مباشرة.
                      </p>
                    )}
                  </div>
                )}

                {job.applicationLink && (
                  <a
                    href={job.applicationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white font-black text-sm shadow-md shadow-[#3A604D]/20 transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>التقديم المباشر عبر رابط الوظيفة الرسمي</span>
                  </a>
                )}

                {job.companySlug && (
                  <Link
                    href={`/companies/${job.companySlug}`}
                    className="w-full py-2.5 rounded-2xl bg-stone-100 dark:bg-[#222E26] hover:bg-stone-200 dark:hover:bg-[#2C3B31] text-stone-700 dark:text-stone-300 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Building2 className="w-4 h-4 text-[#3A604D]" />
                    <span>الملف التعريفي للشركة وكافة وظائفها</span>
                  </Link>
                )}
              </div>

            </div>

            {/* Related Jobs */}
            {relatedJobs.length > 0 && (
              <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-5 border border-stone-200 dark:border-[#2C3831] shadow-xs space-y-3">
                <h3 className="text-xs font-black text-stone-900 dark:text-white">وظائف مشابهة قد تهمك:</h3>
                <div className="space-y-2">
                  {relatedJobs.map((rj) => (
                    <Link
                      key={rj.code}
                      href={`/jobs/${rj.slug}`}
                      className="block p-3 rounded-2xl hover:bg-[#F8F6F0] dark:hover:bg-[#232D28] border border-stone-100 dark:border-[#2C3831] transition-colors"
                    >
                      <h4 className="text-xs font-bold text-stone-900 dark:text-white truncate">{rj.title}</h4>
                      <p className="text-[11px] text-stone-400 mt-0.5">{rj.company} • {rj.city}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 bg-[#F5F2EB]/60 dark:bg-[#0F1411] border-t border-stone-200 dark:border-[#26332C] py-8 text-center text-xs text-stone-500">
        <p>© {new Date().getFullYear()} منصة شغل. جميع الحقوق محفوظة.</p>
        <p className="pt-3 border-t border-stone-200/60 dark:border-[#26332C] mt-3">
          <span>تم التصميم والإنشاء بواسطة </span>
          <a
            href="https://ebnywep.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3A604D] dark:text-[#82C3A3] hover:underline font-bold underline-offset-4"
          >
            EbnyWep
          </a>
        </p>
      </footer>

    </div>
  );
}
