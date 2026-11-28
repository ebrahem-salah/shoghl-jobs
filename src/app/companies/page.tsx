'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building2,
  Search,
  MapPin,
  CheckCircle2,
  Briefcase,
  Phone,
  MessageSquare,
  Globe,
  ExternalLink,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Users,
  Calendar,
  Layers,
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import AddCompanyModal from '@/components/AddCompanyModal';

interface ICompanyItem {
  _id: string;
  name: string;
  nameEn?: string;
  slug: string;
  logo: string;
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
  openJobsCount: number;
}

export default function CompaniesDirectoryPage() {
  const [companies, setCompanies] = useState<ICompanyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedIndustry, setSelectedIndustry] = useState('all');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('keyword', search);
      if (selectedDistrict !== 'all') params.append('district', selectedDistrict);
      if (selectedIndustry !== 'all') params.append('industry', selectedIndustry);

      const res = await fetch(`/api/companies?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCompanies(data.companies);
      }
    } catch (err) {
      console.error('Failed to load companies', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [selectedDistrict, selectedIndustry]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCompanies();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#3A604D] via-[#4A725D] to-[#608B74] flex items-center justify-center text-white shadow-sm shadow-[#3A604D]/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-tight text-stone-900 dark:text-[#E4EBE7]">شُغل</span>
                  <span className="text-[10px] font-bold text-[#2E5E44] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#1A2820] px-2.5 py-0.5 rounded-full border border-[#D0E2D6] dark:border-[#2C4234]">
                    دليل السويس
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 font-medium">Suez Companies Directory</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 text-xs font-bold text-stone-600 dark:text-stone-300">
              <Link href="/" className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1D2721] transition-colors">
                الوظائف الشاغرة
              </Link>
              <Link href="/companies" className="px-3 py-2 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#82C3A3] font-black">
                دليل الشركات والمصانع
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white text-xs font-black shadow-md shadow-[#3A604D]/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>أضف شركتك بالدليل</span>
            </button>
            <ThemeToggle />
          </div>

        </div>
      </header>

      {/* Hero Banner */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-[#EBF2ED]/50 via-[#FAF8F5] to-[#FAF8F5] dark:from-[#1A2520]/50 dark:via-[#131916] dark:to-[#131916] border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#82C3A3] text-xs font-bold border border-[#CCE0D5] dark:border-[#2E4738] mb-4">
            <Building2 className="w-4 h-4 text-[#3A604D]" />
            <span>الدليل الرسمي والمحدث لشركات ومصانع السويس</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-stone-900 dark:text-[#E8EFEA] tracking-tight mb-4">
            تصفح كبرى مصانع وشركات محافظة السويس
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            منطقة عتاقة الصناعية، ميناء العين السخنة، قطاع البترول والصلب والمؤسسات الطبية. تعرف على بيانات كل شركة، عناوينها، وسائل التواصل المباشرة، والوظائف الشاغرة بها.
          </p>

          {/* Search Box */}
          <div className="bg-white dark:bg-[#1B231F] rounded-3xl p-4 sm:p-5 border border-stone-200 dark:border-[#2C3831] shadow-sm max-w-3xl mx-auto text-start">
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-stone-400 absolute right-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="ابحث باسم الشركة (السويس للصلب، موانئ دبي، سوميد) أو النشاط (بترول، لوجستيات)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 rounded-2xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-900 dark:text-white placeholder:text-stone-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#3A604D]/50"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] text-white font-black text-xs sm:text-sm transition-all"
                >
                  بحث بالدليل
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-stone-500 mb-1">المنطقة في السويس</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
                  >
                    <option value="all">كل مناطق وأحياء السويس</option>
                    <option value="عتاقة">منطقة عتاقة الصناعية</option>
                    <option value="السخنة">العين السخنة وميناء السخنة</option>
                    <option value="بور توفيق">بور توفيق وهيئة القناة</option>
                    <option value="فيصل">حي فيصل ومجمع السويس الطبي</option>
                    <option value="الأربعين">حي الأربعين</option>
                    <option value="الزيتيات">حي السويس والزيتيات</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-500 mb-1">القطاع والصناعة</label>
                  <select
                    value={selectedIndustry}
                    onChange={(e) => setSelectedIndustry(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
                  >
                    <option value="all">كل القطاعات والصناعات</option>
                    <option value="حديد وصلب وصناعات ثقيلة">حديد وصلب وصناعات ثقيلة</option>
                    <option value="موانئ ولوجستيات ونقل بحري">موانئ ولوجستيات ونقل بحري</option>
                    <option value="بترول وطاقة وتخزين نفط">بترول وطاقة وتخزين نفط</option>
                    <option value="بتروكيماويات وأسمدة">بتروكيماويات وأسمدة</option>
                    <option value="سيراميك وبورسلين ومواد بناء">سيراميك وبورسلين ومواد بناء</option>
                    <option value="رعاية صحية ومستشفيات">رعاية صحية ومستشفيات</option>
                    <option value="سياحة وفنادق وضيافة">سياحة وفنادق وضيافة</option>
                    <option value="تجارة وتجزئة وسلاسل إمداد">تجارة وتجزئة وسلاسل إمداد</option>
                  </select>
                </div>
              </div>
            </form>
          </div>

        </div>
      </section>

      {/* Companies Grid Section */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-[#E4EBE7]">
              الشركات والمصانع المسجلة ({companies.length})
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              بيانات موثقة مع تواصل فوري مع مسؤولي الموارد البشرية
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#2E7D59] dark:text-[#82C3A3] hover:underline"
          >
            <PlusCircle className="w-4 h-4" />
            <span>تسجيل شركة جديدة</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-3xl bg-stone-100 dark:bg-[#1B231F] animate-pulse"></div>
            ))}
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#1B231F] rounded-3xl border border-stone-200 dark:border-[#2C3831] p-8">
            <Building2 className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto mb-3" />
            <h3 className="text-base font-black text-stone-800 dark:text-stone-200">
              لا توجد شركات مطابقة لمعايير البحث
            </h3>
            <p className="text-xs text-stone-500 mt-1 mb-4">
              يمكنك إعادة ضبط الفلاتر أو تسجيل شركة جديدة الآن.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedDistrict('all');
                setSelectedIndustry('all');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#3A604D] text-white text-xs font-bold"
            >
              عرض كل الشركات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((comp) => (
              <div
                key={comp._id}
                className="bg-white dark:bg-[#1B231F] rounded-3xl p-6 border border-stone-200/90 dark:border-[#2C3831] shadow-xs hover:shadow-lg hover:border-[#3A604D]/40 dark:hover:border-[#527A65]/40 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Top Header: Logo & Verified badge */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-[#EEF5F1] dark:bg-[#202C25] border border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                        {comp.logo || '🏢'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-black text-stone-900 dark:text-white group-hover:text-[#3A604D] dark:group-hover:text-[#82C3A3] transition-colors leading-snug">
                            <Link href={`/companies/${comp.slug}`}>{comp.name}</Link>
                          </h3>
                        </div>
                        {comp.nameEn && (
                          <p className="text-[11px] text-stone-400 font-medium">{comp.nameEn}</p>
                        )}
                      </div>
                    </div>

                    {comp.verified && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-900 shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        موثقة
                      </span>
                    )}
                  </div>

                  {/* Industry & Location Pills */}
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#F5F2EB] dark:bg-[#222B26] font-medium text-stone-700 dark:text-stone-300">
                      <MapPin className="w-3.5 h-3.5 text-[#3A604D] dark:text-[#82C3A3]" />
                      {comp.district}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#90CFA8] font-medium border border-[#D5E6DC] dark:border-[#2C4234]">
                      {comp.industry}
                    </span>
                  </div>

                  {/* Description snippet */}
                  <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-3 leading-relaxed mb-4">
                    {comp.description}
                  </p>

                  {/* Company stats */}
                  <div className="grid grid-cols-2 gap-2 py-2.5 px-3 rounded-2xl bg-[#FAF8F5] dark:bg-[#151D19] border border-stone-200/80 dark:border-[#2A372F] text-[11px] text-stone-600 dark:text-stone-400 mb-5">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#3A604D]" />
                      <span>{comp.employeesCount}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A880]" />
                      <span>تأسست {comp.foundedYear}</span>
                    </div>
                  </div>
                </div>

                {/* Actions bottom */}
                <div>
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-[#253228]">
                    <div className="flex items-center gap-2">
                      <a
                        href={`https://wa.me/${comp.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`مرحباً إدارة التوظيف في ${comp.name}، أود الاستفسار عن فرص العمل المتاحة.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-9 h-9 rounded-xl bg-[#EEF5F1] dark:bg-[#1B2920] hover:bg-[#E2EEE6] text-[#2E7D59] dark:text-[#82C3A3] flex items-center justify-center transition-colors shadow-xs"
                        title="واتساب مباشر"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                      {comp.phone && (
                        <a
                          href={`tel:${comp.phone}`}
                          className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-[#202924] hover:bg-stone-200 text-stone-600 dark:text-stone-300 flex items-center justify-center transition-colors"
                          title="اتصال هاتفي"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      )}
                      {comp.website && (
                        <a
                          href={comp.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-[#202924] hover:bg-stone-200 text-stone-600 dark:text-stone-300 flex items-center justify-center transition-colors"
                          title="الموقع الرسمي"
                        >
                          <Globe className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    <Link
                      href={`/companies/${comp.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3A604D] hover:bg-[#47735D] text-white text-xs font-bold transition-all shadow-xs"
                    >
                      <span>
                        {comp.openJobsCount > 0 ? `${comp.openJobsCount} وظائف` : 'عرض الملف'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </section>

      {/* Add Company Modal */}
      <AddCompanyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCompanyAdded={() => fetchCompanies()}
      />

    </div>
  );
}
