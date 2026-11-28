'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Building2,
  Briefcase,
  MapPin,
  ChevronRight,
  Sparkles,
  Zap,
  CheckCircle2,
  X,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface CompanyResult {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  logo: string;
  industry: string;
  district: string;
  city: string;
  openJobsCount: number;
  verified: boolean;
}

interface JobResult {
  _id: string;
  title: string;
  slug: string;
  company: string;
  companySlug?: string;
  companyLogo?: string;
  city: string;
  district?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  type: string;
  category: string;
  urgent?: boolean;
  featured?: boolean;
}

interface OmniSearchBarProps {
  onSearch?: (keyword: string) => void;
  placeholder?: string;
  initialValue?: string;
  className?: string;
}

export default function OmniSearchBar({
  onSearch,
  placeholder = 'ابحث باسم الشركة (مثل: السويس للصلب، موانئ دبي) أو المسمى الوظيفي (مهندس، محاسب، فني)...',
  initialValue = '',
  className = '',
}: OmniSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<CompanyResult[]>([]);
  const [jobs, setJobs] = useState<JobResult[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search predictions with debounce
  useEffect(() => {
    if (!query.trim()) {
      setCompanies([]);
      setJobs([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        if (data.success) {
          setCompanies(data.companies || []);
          setJobs(data.jobs || []);
          setIsOpen(true);
        }
      } catch (err) {
        console.error('Omnisearch error:', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsOpen(false);
    if (onSearch) {
      onSearch(query.trim());
    } else {
      router.push(`/?keyword=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleClear = () => {
    setQuery('');
    setCompanies([]);
    setJobs([]);
    setIsOpen(false);
    if (onSearch) onSearch('');
  };

  const hasResults = companies.length > 0 || jobs.length > 0;

  return (
    <div className={`relative w-full ${className}`} ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <div className="relative w-full">
          {/* Search Icon */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none text-stone-400">
            <Search className="w-5 h-5 text-[#3A604D] dark:text-[#82C3A3]" />
          </div>

          {/* Input field */}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!isOpen && e.target.value.trim()) setIsOpen(true);
            }}
            onFocus={() => {
              if (query.trim() && (companies.length > 0 || jobs.length > 0)) {
                setIsOpen(true);
              }
            }}
            placeholder={placeholder}
            className="w-full pr-12 pl-28 sm:pl-32 py-4 rounded-2xl border-2 border-stone-200 dark:border-[#2C3831] bg-white dark:bg-[#131916] text-stone-900 dark:text-white placeholder:text-stone-400 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#3A604D] dark:focus:border-[#82C3A3] shadow-sm transition-all"
          />

          {/* Clear & Search Button group */}
          <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 rounded-full hover:bg-stone-100 dark:hover:bg-[#222E26] transition-colors"
                title="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="submit"
              className="px-4 sm:px-6 py-2.5 rounded-xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white font-black text-xs sm:text-sm shadow-md shadow-[#3A604D]/20 transition-all flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>بحث</span>
            </button>
          </div>
        </div>
      </form>

      {/* Live Dropdown Results */}
      {isOpen && query.trim().length > 0 && (
        <div className="absolute top-full mt-2.5 left-0 right-0 z-50 bg-white dark:bg-[#1A231E] rounded-3xl border border-stone-200 dark:border-[#2E3D33] shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200 text-start">
          
          {loading ? (
            <div className="p-6 text-center text-xs text-stone-500 dark:text-stone-400 flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-[#3A604D] border-t-transparent rounded-full animate-spin"></div>
              <span>جاري فحص الشركات والوظائف في السويس...</span>
            </div>
          ) : !hasResults ? (
            <div className="p-8 text-center">
              <Building2 className="w-10 h-10 text-stone-300 dark:text-stone-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-stone-700 dark:text-stone-300">
                لم نجد شركة أو وظيفة مطابقة لـ &quot;{query}&quot;
              </p>
              <p className="text-xs text-stone-400 mt-1">
                جرب البحث بكلمة عامة مثل (مهندس، كاشير، سويس للصلب، موانئ دبي، عتاقة)
              </p>
            </div>
          ) : (
            <div className="max-h-[460px] overflow-y-auto divide-y divide-stone-100 dark:divide-[#253228]">
              
              {/* Companies Section */}
              {companies.length > 0 && (
                <div className="p-3">
                  <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-black text-[#2E7D59] dark:text-[#82C3A3] uppercase tracking-wider">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" />
                      الشركات والمصانع بالسويس ({companies.length})
                    </span>
                    <Link
                      href="/companies"
                      onClick={() => setIsOpen(false)}
                      className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 font-semibold"
                    >
                      دليل الشركات ←
                    </Link>
                  </div>

                  <div className="space-y-1 mt-1">
                    {companies.map((comp) => (
                      <Link
                        key={comp._id}
                        href={`/companies/${comp.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F3F7F4] dark:hover:bg-[#223127] transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#EAF2ED] dark:bg-[#15201A] border border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-xl shrink-0 group-hover:scale-105 transition-transform">
                            {comp.logo || '🏢'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100 group-hover:text-[#3A604D] dark:group-hover:text-[#82C3A3] transition-colors">
                                {comp.name}
                              </span>
                              {comp.verified && (
                                <span title="شركة معتمدة">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 fill-blue-500/20" />
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#3A604D]" />
                                {comp.district}
                              </span>
                              <span>•</span>
                              <span>{comp.industry}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#2E7D59] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#17251E] px-2 py-1 rounded-xl border border-[#CCE0D5] dark:border-[#283C2F]">
                            {comp.openJobsCount > 0 ? `${comp.openJobsCount} وظائف متاحة` : 'عرض البروفايل'}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Jobs Section */}
              {jobs.length > 0 && (
                <div className="p-3">
                  <div className="px-3 py-1.5 text-[11px] font-black text-stone-600 dark:text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#C5A880]" />
                    الوظائف الشاغرة ({jobs.length})
                  </div>

                  <div className="space-y-1 mt-1">
                    {jobs.map((job) => (
                      <Link
                        key={job._id}
                        href={`/jobs/${job.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F3F7F4] dark:hover:bg-[#223127] transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#FAF6EE] dark:bg-[#23261C] border border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-lg shrink-0 group-hover:scale-105 transition-transform">
                            {job.companyLogo || '💼'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-[#3A604D] dark:group-hover:text-[#82C3A3] transition-colors">
                                {job.title}
                              </span>
                              {job.urgent && (
                                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-red-600 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded-md">
                                  <Zap className="w-2.5 h-2.5" />
                                  عاجل
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                              <span className="font-medium text-stone-700 dark:text-stone-300">{job.company}</span>
                              <span>•</span>
                              <span>{job.city} {job.district ? `(${job.district})` : ''}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-left shrink-0">
                          <span className="text-xs font-black text-[#2E7D59] dark:text-[#82C3A3] block">
                            {job.salaryMin && job.salaryMax
                              ? `${job.salaryMin.toLocaleString('ar-EG')} ج.م`
                              : 'راتب مجزي'}
                          </span>
                          <span className="text-[10px] text-stone-400">{job.type}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Action Footer */}
              <div className="p-3 bg-stone-50/70 dark:bg-[#141C18] flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 text-[#2E7D59] dark:text-[#82C3A3] font-bold hover:underline"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>عرض كل نتائج البحث عن &quot;{query}&quot;</span>
                </button>

                <Link
                  href="/companies"
                  onClick={() => setIsOpen(false)}
                  className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 font-semibold"
                >
                  تصفح دليل شركات السويس ←
                </Link>
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
}
