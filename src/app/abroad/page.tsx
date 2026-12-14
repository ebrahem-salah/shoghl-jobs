'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Globe2,
  Briefcase,
  MapPin,
  Building2,
  Plane,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Mail,
  MessageSquare,
  ExternalLink,
  Search,
  Filter,
  DollarSign,
  Award,
  Compass,
  Clock,
  RefreshCw,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import {
  IJob,
  getWhatsAppJobApplyLink,
  getEmailJobApplyLink,
  getAbroadDestination,
  formatJobTimeAgo,
} from '@/lib/jobHelpers';

interface LiveAbroadJob extends IJob {
  destination: string;
  flag: string;
}

const COUNTRIES = [
  { id: 'all', label: 'جميع الوجهات', flag: '🌍' },
  { id: 'قبرص', label: 'قبرص', flag: '🇨🇾' },
  { id: 'السعودية', label: 'السعودية', flag: '🇸🇦' },
  { id: 'الإمارات', label: 'الإمارات', flag: '🇦🇪' },
  { id: 'قطر', label: 'قطر', flag: '🇶🇦' },
  { id: 'الكويت', label: 'الكويت', flag: '🇰🇼' },
  { id: 'سلطنة عمان', label: 'سلطنة عُمان', flag: '🇴🇲' },
  { id: 'ألمانيا', label: 'ألمانيا وأوروبا', flag: '🇩🇪' },
  { id: 'عن بُعد / Remote', label: 'عمل عن بُعد دولي', flag: '💻' },
];

export default function AbroadJobsPage() {
  const [jobs, setJobs] = useState<LiveAbroadJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState<LiveAbroadJob | null>(null);

  const fetchAbroadJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/jobs?abroad=true', { cache: 'no-store' });
      const data = await res.json();
      if (data.success && Array.isArray(data.jobs)) {
        const mapped: LiveAbroadJob[] = data.jobs.map((j: IJob) => {
          const { destination, flag } = getAbroadDestination(j);
          return {
            ...j,
            destination,
            flag,
          };
        });
        setJobs(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch live abroad jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAbroadJobs();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(['الكل']);
    jobs.forEach((j) => {
      if (j.category) set.add(j.category);
    });
    return Array.from(set);
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchCountry =
        selectedCountry === 'all' ||
        job.destination === selectedCountry ||
        (selectedCountry === 'ألمانيا' &&
          (job.destination === 'ألمانيا' ||
            job.destination === 'أوروبا' ||
            job.destination === 'إيطاليا' ||
            job.destination === 'اليونان'));

      const matchCategory = selectedCategory === 'الكل' || job.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchSearch =
        !query ||
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.destination.toLowerCase().includes(query) ||
        (job.district || '').toLowerCase().includes(query) ||
        (job.description || '').toLowerCase().includes(query);

      return matchCountry && matchCategory && matchSearch;
    });
  }, [jobs, selectedCountry, selectedCategory, searchQuery]);

  const formatSalary = (job: LiveAbroadJob) => {
    if (job.hideSalary || (!job.salaryMin && !job.salaryMax)) {
      return 'يُحدد وفقاً للتعاقد والخبرة';
    }
    if (job.salaryMin && job.salaryMax && job.salaryMax !== job.salaryMin) {
      return `${job.salaryMin.toLocaleString('ar-EG')} - ${job.salaryMax.toLocaleString('ar-EG')} ${job.currency || ''}`;
    }
    return `يبدأ من ${(job.salaryMin || job.salaryMax || 0).toLocaleString('ar-EG')} ${job.currency || ''}`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#3A604D] via-[#4A725D] to-[#608B74] flex items-center justify-center text-white shadow-sm shadow-[#3A604D]/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-tight text-stone-900 dark:text-[#E4EBE7]">شُغل</span>
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                    <Plane className="w-3 h-3" /> وظائف بالخارج للمصريين
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 font-medium">Live International & Remote Vacancies</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300">
              <Link href="/" className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors">
                🇪🇬 وظائف مصر والمحافظات
              </Link>
              <Link
                href="/abroad"
                className="px-3 py-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/20"
              >
                ✈️ وظائف الخارج والسفر
              </Link>
              <Link
                href="/companies"
                className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors flex items-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-[#3A604D]" />
                <span>دليل الشركات</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-stone-100 dark:bg-[#1D2721] hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لوظائف مصر</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 md:py-16 bg-gradient-to-b from-amber-50/60 via-[#FAF8F5] to-[#FAF8F5] dark:from-amber-950/20 dark:via-[#131916] dark:to-[#131916] border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/70 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-xs font-bold border border-amber-300/60 dark:border-amber-800 mb-6 shadow-xs">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>سحب حي ومباشر يومياً — بدون أي إعلانات تجريبية</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-[#E4EBE7] tracking-tight leading-tight mb-4">
            وظائف حية بالخارج والعمل الدولي <span className="text-amber-600 dark:text-amber-400">محدثة يومياً</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-stone-600 dark:text-stone-300 font-medium mb-8 leading-relaxed">
            نشرات السفر الرسمية الصادرة عن وزارة العمل المصرية، وظائف الخليج والدول العربية، وفرص العمل عن بُعد وأوروبا المباشرة بروابط تقديم فعلية.
          </p>

          {/* Quick Search Input */}
          <div className="max-w-2xl mx-auto relative mb-6">
            <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالدولة أو التخصص (قبرص، السعودية، دبي، مبرمج، مهندس، وزارة العمل...)"
              className="w-full pr-12 pl-4 py-3.5 rounded-2xl bg-white dark:bg-[#1A2520] border border-stone-200 dark:border-[#2C4234] focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm text-sm text-stone-800 dark:text-stone-100 placeholder-stone-400"
            />
          </div>

          {/* Safety Disclaimer Banner + Official Gov Portal */}
          <div className="max-w-3xl mx-auto p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-right flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <strong className="font-bold block mb-1">مصادر توظيف مباشرة بدون مواقع إخبارية:</strong>
                جميع الوظائف هنا مربوطة مباشرة ببوابات التوظيف الأصلية أو جهات العمل. للتقديم على فرص وزارة العمل الحكومية مباشرة، استخدم البوابة الرسمية للوزارة:
              </div>
            </div>
            <a
              href="https://mom.manpower.gov.eg/"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>بوابة وزارة العمل الرسمية</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Country Filter Chips */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3 text-xs font-bold text-stone-500 dark:text-stone-400">
            <Compass className="w-4 h-4 text-amber-600" />
            <span>اختر الوجهة أو نظام العمل:</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {COUNTRIES.map((c) => {
              const active = selectedCountry === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCountry(c.id)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                    active
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-600/30'
                      : 'bg-white dark:bg-[#1A2520] hover:bg-stone-100 dark:hover:bg-[#23312B] text-stone-700 dark:text-stone-200 border-stone-200 dark:border-[#2C4234]'
                  }`}
                >
                  <span className="text-base">{c.flag}</span>
                  <span>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Pills */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3 text-xs font-bold text-stone-500 dark:text-stone-400">
            <Filter className="w-4 h-4 text-amber-600" />
            <span>التخصص والمجال الوظيفي:</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                      : 'bg-stone-100 dark:bg-[#1A2520] text-stone-600 dark:text-stone-300 hover:bg-stone-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-200 dark:border-[#26332C]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-stone-900 dark:text-[#E4EBE7]">الوظائف الحية المتاحة:</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
              {filteredJobs.length} فرصة حية
            </span>
          </div>
          <button
            onClick={fetchAbroadJobs}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-amber-600 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث القائمة</span>
          </button>
        </div>

        {/* Job Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-72 rounded-3xl bg-white dark:bg-[#19231E] border border-stone-200 dark:border-[#26332C] p-6 animate-pulse"
              />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-[#1A2520] rounded-3xl border border-stone-200 dark:border-[#2C4234] p-8">
            <Globe2 className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-stone-800 dark:text-stone-200 mb-1">لا توجد وظائف مطابقة للبحث حالياً</h3>
            <p className="text-xs text-stone-400 mb-4">جرّب اختيار "جميع الوجهات" أو مسح شريط البحث لعرض كل الفرص الحية.</p>
            <button
              onClick={() => {
                setSelectedCountry('all');
                setSelectedCategory('الكل');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-stone-900 text-white dark:bg-white dark:text-stone-900 text-xs font-bold"
            >
              عرض كافة وظائف الخارج
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredJobs.map((job) => {
              const timeAgo = formatJobTimeAgo(job.createdAt);
              const isMinistry = job.company.includes('وزارة العمل');

              return (
                <div
                  key={job.code}
                  className="bg-white dark:bg-[#19231E] rounded-3xl p-4 sm:p-6 border border-stone-200/90 dark:border-[#26332C] hover:border-amber-500/50 dark:hover:border-amber-500/40 hover:shadow-lg hover:shadow-amber-500/5 transition-all flex flex-col justify-between group touch-manipulation"
                >
                  <div>
                    {/* Card Header: Flag & Company */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl p-1.5 bg-stone-50 dark:bg-[#131916] rounded-xl border border-stone-100 dark:border-[#26332C]">
                          {job.flag}
                        </span>
                        <div>
                          <span className="text-[11px] font-extrabold text-amber-600 dark:text-amber-400 tracking-wider block">
                            #{job.code}
                          </span>
                          <h4 className="text-xs font-bold text-stone-600 dark:text-stone-300 line-clamp-1">
                            {job.company}
                          </h4>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 dark:bg-[#141B18] text-stone-600 dark:text-stone-400 shrink-0">
                        {job.destination}
                      </span>
                    </div>

                    {/* Job Title */}
                    <h3 className="text-base font-black text-stone-900 dark:text-[#E4EBE7] group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug mb-3">
                      {job.title}
                    </h3>

                    {/* Location & Category */}
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mb-3 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        {job.district || job.destination}
                      </span>
                      <span>•</span>
                      <span className="truncate">{job.category}</span>
                    </div>

                    {/* Salary & Freshness */}
                    <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/40 mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-200 text-xs font-black min-w-0">
                        <DollarSign className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="truncate">{formatSalary(job)}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                        <Clock className="w-3 h-3" />
                        {timeAgo.label}
                      </span>
                    </div>

                    {/* Source / Type Badges */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {isMinistry && (
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                          🇪🇬 بيان رسمي — وزارة العمل
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-stone-100 dark:bg-[#141B18] text-stone-600 dark:text-stone-300">
                        {job.type}
                      </span>
                    </div>

                    {/* Requirements Snippet */}
                    {job.requirements?.length > 0 && (
                      <div className="space-y-1 mb-5">
                        {job.requirements.slice(0, 2).map((req, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-[11px] text-stone-600 dark:text-stone-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <span className="line-clamp-1">{req}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Action Buttons */}
                  <div className="pt-4 border-t border-stone-100 dark:border-[#232F27] flex items-center gap-2">
                    <button
                      onClick={() => setSelectedJob(job)}
                      className="flex-1 py-2.5 px-3 rounded-2xl bg-stone-100 dark:bg-[#1D2721] hover:bg-stone-200 dark:hover:bg-[#27352D] text-stone-800 dark:text-stone-200 text-xs font-bold transition-all text-center"
                    >
                      التفاصيل
                    </button>

                    {job.whatsappContact && (
                      <a
                        href={getWhatsAppJobApplyLink(job.whatsappContact, {
                          code: job.code,
                          title: job.title,
                          company: job.company,
                          city: job.destination,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3.5 rounded-2xl bg-[#2E7D59] hover:bg-[#378F67] active:scale-95 text-white text-xs font-black shadow-md shadow-[#2E7D59]/20 transition-all flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>واتساب</span>
                      </a>
                    )}

                    {job.emailContact && (
                      <a
                        href={getEmailJobApplyLink(job.emailContact, {
                          code: job.code,
                          title: job.title,
                          company: job.company,
                        })}
                        className="py-2.5 px-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-black shadow-md shadow-amber-600/20 transition-all flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>إيميل HR</span>
                      </a>
                    )}

                    {job.applicationLink && !job.emailContact && !job.whatsappContact && (
                      <a
                        href={job.applicationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-4 rounded-2xl bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-black shadow-md shadow-amber-600/20 transition-all flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>تقديم</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-[#19231E] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 dark:border-[#2C4234] shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-stone-100 dark:border-[#26332C]">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedJob.flag}</span>
                <div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">#{selectedJob.code}</span>
                  <h2 className="text-lg font-black text-stone-900 dark:text-[#E4EBE7] leading-snug">
                    {selectedJob.title}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {selectedJob.company} • {selectedJob.destination}
                    {selectedJob.district ? ` (${selectedJob.district})` : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-[#141B18] hover:bg-stone-200 flex items-center justify-center text-stone-600 dark:text-stone-300 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Salary Box */}
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 mb-5">
              <span className="text-xs text-amber-800 dark:text-amber-300 font-bold block mb-1">الراتب والبدلات:</span>
              <span className="text-base font-black text-amber-900 dark:text-amber-100">{formatSalary(selectedJob)}</span>
              <span className="text-xs text-stone-500 block mt-1">نوع العمل: {selectedJob.type}</span>
            </div>

            {/* Description */}
            <div className="mb-5">
              <h4 className="text-xs font-extrabold text-stone-400 uppercase tracking-wider mb-2">تفاصيل الوظيفة:</h4>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed bg-stone-50 dark:bg-[#141B18] p-4 rounded-2xl whitespace-pre-line">
                {selectedJob.description}
              </p>
            </div>

            {/* Requirements */}
            {selectedJob.requirements?.length > 0 && (
              <div className="mb-5">
                <h4 className="text-xs font-extrabold text-stone-400 uppercase tracking-wider mb-2">الشروط والمتطلبات:</h4>
                <ul className="space-y-1.5">
                  {selectedJob.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-stone-700 dark:text-stone-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefits */}
            {selectedJob.benefits?.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-extrabold text-stone-400 uppercase tracking-wider mb-2">المزايا:</h4>
                <ul className="space-y-1.5">
                  {selectedJob.benefits.map((ben, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-stone-700 dark:text-stone-200">
                      <Award className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-4 border-t border-stone-100 dark:border-[#26332C] flex flex-wrap items-center justify-end gap-2.5">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-5 py-2.5 rounded-2xl bg-stone-100 dark:bg-[#1D2721] text-stone-700 dark:text-stone-300 text-xs font-bold"
              >
                إغلاق
              </button>

              <Link
                href={`/jobs/${selectedJob.slug}`}
                className="px-5 py-2.5 rounded-2xl bg-stone-200 dark:bg-[#23312A] text-stone-800 dark:text-stone-200 text-xs font-bold"
              >
                صفحة الوظيفة
              </Link>

              {selectedJob.whatsappContact && (
                <a
                  href={getWhatsAppJobApplyLink(selectedJob.whatsappContact, {
                    code: selectedJob.code,
                    title: selectedJob.title,
                    company: selectedJob.company,
                    city: selectedJob.destination,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-2xl bg-[#2E7D59] hover:bg-[#378F67] text-white text-xs font-black shadow-md shadow-[#2E7D59]/20 flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>تقديم عبر واتساب الشركة</span>
                </a>
              )}

              {selectedJob.emailContact && (
                <a
                  href={getEmailJobApplyLink(selectedJob.emailContact, {
                    code: selectedJob.code,
                    title: selectedJob.title,
                    company: selectedJob.company,
                  })}
                  className="px-5 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-md shadow-amber-600/20 flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>إرسال CV بالإيميل</span>
                </a>
              )}

              {selectedJob.applicationLink && (
                <a
                  href={selectedJob.applicationLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] text-white text-xs font-black shadow-md shadow-[#3A604D]/20 flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>التقديم عبر الرابط الرسمي</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
