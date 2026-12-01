'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Search,
  MapPin,
  Bot,
  PlusCircle,
  Sparkles,
  Zap,
  CheckCircle,
  MessageSquare,
  Building2,
  TrendingUp,
  Layers,
  ArrowRight,
  Leaf,
  CheckCircle2,
  ChevronLeft,
} from 'lucide-react';
import JobCard from '@/components/JobCard';
import PostJobModal from '@/components/PostJobModal';
import ThemeToggle from '@/components/ThemeToggle';
import OmniSearchBar from '@/components/OmniSearchBar';
import { IJob, getWhatsAppBotSubmitLink } from '@/lib/jobHelpers';

interface IFeaturedCompany {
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

export default function HomePage() {
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [featuredCompanies, setFeaturedCompanies] = useState<IFeaturedCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters state
  const [keyword, setKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const botLink = getWhatsAppBotSubmitLink();

  const fetchJobs = async (customKeyword?: string) => {
    setLoading(true);
    try {
      const activeKeyword = customKeyword !== undefined ? customKeyword : keyword;
      const params = new URLSearchParams();
      if (activeKeyword) params.append('keyword', activeKeyword);
      if (selectedCity !== 'all') params.append('city', selectedCity);
      if (selectedDistrict !== 'all') params.append('district', selectedDistrict);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedType !== 'all') params.append('type', selectedType);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.jobs);
      }
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/companies?featured=true');
      const data = await res.json();
      if (data.success) {
        setFeaturedCompanies(data.companies.slice(0, 6));
      }
    } catch (err) {
      console.error('Failed to fetch companies', err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchCompanies();
  }, [selectedCity, selectedDistrict, selectedCategory, selectedType]);

  const handleOmniSearch = (newKeyword: string) => {
    setKeyword(newKeyword);
    fetchJobs(newKeyword);
  };

  const handleDistrictClick = (districtName: string) => {
    if (selectedDistrict === districtName) {
      setSelectedDistrict('all');
    } else {
      setSelectedDistrict(districtName);
      setSelectedCity('السويس');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#131916] text-[#222B26] dark:text-[#E4EBE7] font-sans selection:bg-[#3A604D] selection:text-white">
      
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/90 dark:bg-[#131916]/90 backdrop-blur-md border-b border-stone-200/80 dark:border-[#26332C] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#3A604D] via-[#4A725D] to-[#608B74] flex items-center justify-center text-white shadow-sm shadow-[#3A604D]/20 group-hover:scale-105 transition-transform">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black tracking-tight text-stone-900 dark:text-[#E4EBE7]">شُغل</span>
                  <span className="text-[10px] font-bold text-[#2E5E44] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#1A2820] px-2.5 py-0.5 rounded-full border border-[#D0E2D6] dark:border-[#2C4234]">
                    السويس ومصر
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 font-medium">Shoghl Jobs & Companies</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-stone-600 dark:text-stone-300">
              <Link href="/" className="px-3 py-2 rounded-xl bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#82C3A3]">
                الوظائف المتاحة
              </Link>
              <Link
                href="/abroad"
                className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/20 transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <span>✈️ وظائف بالخارج للمصريين</span>
                <span className="text-[9px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-black">جديد</span>
              </Link>
              <Link
                href="/companies"
                className="px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-[#1B2520] transition-colors flex items-center gap-1.5"
              >
                <Building2 className="w-3.5 h-3.5 text-[#3A604D]" />
                <span>دليل الشركات</span>
              </Link>
              <Link
                href="/employers"
                className="px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border border-emerald-500/20 transition-colors flex items-center gap-1.5"
              >
                <span>📢 للشركات (انشر مجاناً)</span>
              </Link>
            </nav>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/abroad"
              className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30 text-xs font-bold transition-all shadow-xs"
            >
              <span>✈️ وظائف الخارج</span>
            </Link>

            <Link
              href="/companies"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-stone-100 dark:bg-[#1D2721] hover:bg-stone-200 text-stone-700 dark:text-stone-200 text-xs font-bold transition-all"
            >
              <Building2 className="w-4 h-4 text-[#3A604D]" />
              <span>دليل الشركات</span>
            </Link>

            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-2xl bg-[#3A604D] hover:bg-[#47735D] active:scale-95 text-white text-xs font-black shadow-md shadow-[#3A604D]/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>أضف وظيفة</span>
            </button>

            <ThemeToggle />
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 md:py-20 bg-gradient-to-b from-[#EBF2ED]/50 via-[#FAF8F5] to-[#FAF8F5] dark:from-[#1A2520]/50 dark:via-[#131916] dark:to-[#131916] border-b border-stone-200/80 dark:border-[#26332C]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF5F1] dark:bg-[#1C2C23] text-[#2E5E44] dark:text-[#82C3A3] text-xs font-bold border border-[#CCE0D5] dark:border-[#2E4738] mb-6 shadow-xs">
            <Sparkles className="w-4 h-4 text-[#3A604D] dark:text-[#82C3A3]" />
            <span>محرك التوظيف الشامل: مدارس خاصة ودولية • شركات ولينكد إن • مصانع المحافظات</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-stone-900 dark:text-[#E8EFEA] tracking-tight leading-tight md:leading-snug mb-5">
            دليلك الأكبر لجميع وظائف مصر <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2D4A3B] via-[#3A604D] to-[#608B74] dark:from-[#82C3A3] dark:via-[#A9D7BF] dark:to-[#E4EBE7]">
              فلترة ذكية بكل محافظة وتقديم مباشر للشركات
            </span>
          </h1>

          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-2xl mx-auto mb-8 leading-relaxed font-normal">
            تصفح أحدث شواغر المدارس الدولية واللغات، كبرى الشركات والبنوك عبر LinkedIn، مصانع عتاقة والسخنة والعاشر من رمضان، وجروبات التوظيف الموثقة مع إيميل الـ HR المباشر.
          </p>

          {/* Smart Omni Search Bar */}
          <div className="max-w-3xl mx-auto mb-6">
            <OmniSearchBar
              onSearch={handleOmniSearch}
              placeholder="ابحث باسم المدرسة، الشركة (مثل: الشويفات، فودافون، السويس للصلب، CIB) أو التخصص (معلم لغات، مهندس، محاسب)..."
            />
          </div>

          {/* Quick Hub Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold max-w-3xl mx-auto mb-8">
            <span className="text-stone-400 text-[11px] ml-1">الوجهات الأكثر طلباً:</span>
            <Link
              href="/abroad"
              className="px-3 py-1.5 rounded-xl border text-[11px] transition-all cursor-pointer bg-gradient-to-r from-amber-500/15 to-amber-600/15 hover:from-amber-500/25 hover:to-amber-600/25 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800 font-bold flex items-center gap-1 shadow-xs"
            >
              <span>✈️ وظائف بالخارج (الخليج وأوروبا)</span>
              <span className="text-[9px] bg-amber-600 text-white px-1 py-0.2 rounded-full font-extrabold">مطلوب مصريين</span>
            </Link>
            {[
              { id: 'السويس', label: 'السويس والعين السخنة ⚓', isCity: true },
              { id: 'القاهرة', label: 'القاهرة والتجمع والمعادي 🏙️', isCity: true },
              { id: 'الجيزة', label: 'الجيزة و 6 أكتوبر والشيخ زايد 🏢', isCity: true },
              { id: 'مدارس وتعليم وتدريس', label: 'مدارس خاصة ودولية ولغات 🎓', isCategory: true },
              { id: 'الإسكندرية', label: 'الإسكندرية وبرج العرب 🌊', isCity: true },
              { id: 'الشرقية', label: 'العاشر من رمضان والشرقية 🏭', isCity: true },
              { id: 'عن بُعد / Remote', label: 'وظائف عن بُعد / Remote 💻', isCity: true },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  if (t.isCity) {
                    setSelectedCity(selectedCity === t.id ? 'all' : t.id);
                    setSelectedDistrict('all');
                  } else if (t.isCategory) {
                    setSelectedCategory(selectedCategory === t.id ? 'all' : t.id);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
                  (t.isCity && selectedCity === t.id) || (t.isCategory && selectedCategory === t.id)
                    ? 'bg-[#3A604D] text-white border-[#3A604D] shadow-xs'
                    : 'bg-white dark:bg-[#1A231E] border-stone-200 dark:border-[#2C3831] text-stone-600 dark:text-stone-300 hover:border-[#3A604D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Filters Dropdown Card */}
          <div className="bg-white/80 dark:bg-[#1B231F]/80 backdrop-blur-md rounded-2xl p-4 border border-stone-200/90 dark:border-[#2C3831] max-w-4xl mx-auto text-start">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-stone-500 mb-1">المحافظة / المدينة</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
                >
                  <option value="all">🌍 كل محافظات مصر</option>
                  <optgroup label="مدن القناة وسيناء والبحر الأحمر">
                    <option value="السويس">السويس (المركز ومصانع عتاقة والسخنة)</option>
                    <option value="الإسماعيلية">الإسماعيلية</option>
                    <option value="بورسعيد">بورسعيد</option>
                    <option value="البحر الأحمر">البحر الأحمر (الغردقة والجونة)</option>
                    <option value="جنوب سيناء">جنوب سيناء (شرم الشيخ ودهب)</option>
                  </optgroup>
                  <optgroup label="القاهرة الكبرى">
                    <option value="القاهرة">القاهرة (التجمع، مدينة نصر، المعادي)</option>
                    <option value="الجيزة">الجيزة (6 أكتوبر، الشيخ زايد، الدقي)</option>
                    <option value="القليوبية">القليوبية (العبور، شبرا الخيمة)</option>
                  </optgroup>
                  <optgroup label="الإسكندرية والساحل">
                    <option value="الإسكندرية">الإسكندرية وبرج العرب</option>
                    <option value="مطروح">مطروح والساحل الشمالي</option>
                  </optgroup>
                  <optgroup label="الدلتا والمدن الصناعية">
                    <option value="الشرقية">الشرقية (العاشر من رمضان، الزقازيق)</option>
                    <option value="الدقهلية">الدقهلية (المنصورة)</option>
                    <option value="الغربية">الغربية (طنطا والمحلة الكبرى)</option>
                    <option value="المنوفية">المنوفية (مدينة السادات)</option>
                    <option value="البحيرة">البحيرة</option>
                    <option value="دمياط">دمياط</option>
                    <option value="كفر الشيخ">كفر الشيخ</option>
                  </optgroup>
                  <optgroup label="محافظات الصعيد">
                    <option value="أسيوط">أسيوط</option>
                    <option value="سوهاج">سوهاج</option>
                    <option value="المنيا">المنيا</option>
                    <option value="بني سويف">بني سويف</option>
                    <option value="الفيوم">الفيوم</option>
                    <option value="قنا">قنا</option>
                    <option value="الأقصر">الأقصر</option>
                    <option value="أسوان">أسوان</option>
                  </optgroup>
                  <optgroup label="العمل أونلاين">
                    <option value="عن بُعد / Remote">💻 عن بُعد / Remote (من المنزل)</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-500 mb-1">التخصص / المجال</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
                >
                  <option value="all">كل المجالات والتخصصات</option>
                  <option value="مدارس وتعليم وتدريس">🎓 مدارس وتعليم وتدريس (خاص ودولي ولغات)</option>
                  <option value="برمجة وتكنولوجيا المعلومات">💻 برمجة وتكنولوجيا المعلومات (LinkedIn & Tech)</option>
                  <option value="بنوك وقطاع مصرفي واستثمار">🏦 بنوك ومصارف ومؤسسات مالية</option>
                  <option value="هندسة وصناعات ثقيلة">⚙️ هندسة وصناعات ثقيلة ومصانع</option>
                  <option value="موانئ ولوجستيات ونقل بحري">🚢 موانئ ولوجستيات ونقل وشحن</option>
                  <option value="بترول وطاقة وتخزين نفط">⛽ بترول وطاقة وبتروكيماويات</option>
                  <option value="محاسبة ومالية">📊 محاسبة ومالية ومراجعة</option>
                  <option value="رعاية صحية ومستشفيات">🏥 رعاية صحية ومستشفيات وصيدلة</option>
                  <option value="سياحة وفنادق وضيافة">🏨 سياحة وفنادق ومنتجعات ومطاعم</option>
                  <option value="مبيعات وتسويق">📢 مبيعات وتسويق وتجارة إلكترونية</option>
                  <option value="خدمة عملاء وكول سنتر">🎧 خدمة عملاء وكول سنتر (عربي ولغات)</option>
                  <option value="إدارة وسكرتارية وموارد بشرية">💼 إدارة وسكرتارية وموارد بشرية (HR)</option>
                  <option value="أمن وحراسة وسلامة">🛡️ أمن وحراسة وسلامة وصحة مهنية</option>
                  <option value="حرف ومهن وصيانة">🔧 حرف ومهن وصيانة وفنيين</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-500 mb-1">نوع الدوام</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-[#2C3831] bg-[#FAF8F5] dark:bg-[#131916] text-stone-800 dark:text-stone-200 font-medium focus:outline-none"
                >
                  <option value="all">كل أنواع الدوام</option>
                  <option value="دوام كامل">دوام كامل</option>
                  <option value="دوام جزئي">دوام جزئي</option>
                  <option value="عن بُعد / Remote">عن بُعد / Remote</option>
                  <option value="تدريب">تدريب</option>
                </select>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Featured Suez Companies Section */}
      {featuredCompanies.length > 0 && (
        <section className="py-12 bg-white dark:bg-[#17201B] border-b border-stone-200/80 dark:border-[#26332C]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-white">
                    كبرى شركات ومصانع محافظة السويس 🏢
                  </h2>
                  <span className="text-[10px] font-bold text-[#2E7D59] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#1C2C23] px-2 py-0.5 rounded-full border border-[#D5E6DC] dark:border-[#2A3F32]">
                    موثقة
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  تصفح ملفات الشركات والتقديم المباشر على وظائفها
                </p>
              </div>

              <Link
                href="/companies"
                className="inline-flex items-center gap-1.5 text-xs font-black text-[#2E7D59] dark:text-[#82C3A3] hover:underline"
              >
                <span>عرض الدليل الشامل ({featuredCompanies.length}+)</span>
                <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredCompanies.map((comp) => (
                <Link
                  key={comp._id}
                  href={`/companies/${comp.slug}`}
                  className="p-4 rounded-2xl bg-[#FAF8F5] dark:bg-[#1B231F] border border-stone-200/90 dark:border-[#2A372F] hover:border-[#3A604D] dark:hover:border-[#82C3A3] hover:shadow-md transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#141C18] border border-stone-200 dark:border-[#2C3831] flex items-center justify-center text-2xl group-hover:scale-105 transition-transform shrink-0">
                      {comp.logo || '🏢'}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-stone-900 dark:text-white group-hover:text-[#3A604D] dark:group-hover:text-[#82C3A3] transition-colors line-clamp-1">
                          {comp.name}
                        </span>
                        {comp.verified && (
                          <CheckCircle2 className="w-3 h-3 text-blue-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                        {comp.district} • {comp.industry}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-[#2E7D59] dark:text-[#82C3A3] bg-[#EEF5F1] dark:bg-[#132219] px-2 py-1 rounded-xl shrink-0">
                    {comp.openJobsCount > 0 ? `${comp.openJobsCount} وظائف` : 'بروفايل'}
                  </span>
                </Link>
              ))}
            </div>

          </div>
        </section>
      )}

      {/* Jobs Grid Section */}
      <section className="py-16 md:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl font-black text-stone-900 dark:text-[#E4EBE7]">
              الوظائف الشاغرة المتاحة حالياً
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              {loading ? 'جاري تحميل الوظائف...' : `عرض ${jobs.length} فرصة متوافقة مع اختياراتك`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2E7D59] animate-pulse"></span>
            <span className="text-xs font-bold text-[#2E7D59] dark:text-[#82C3A3]">
              تقديم مباشر على الواتساب
            </span>
          </div>
        </div>

        {/* Loading / Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-72 rounded-3xl bg-stone-200/60 dark:bg-[#1B231F] animate-pulse"></div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-[#1B231F] rounded-3xl border border-stone-200 dark:border-[#2C3831] p-8">
            <Briefcase className="w-12 h-12 text-stone-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-900 dark:text-white">لا توجد وظائف مطابقة لبحثك</h3>
            <p className="text-xs text-stone-500 mt-1 mb-6">جرّب تغيير فلاتر المدينة أو التصنيف، أو أضف وظيفة جديدة بنفسك.</p>
            <button
              onClick={() => {
                setSelectedCity('all');
                setSelectedDistrict('all');
                setSelectedCategory('all');
                setSelectedType('all');
                setKeyword('');
                fetchJobs('');
              }}
              className="px-6 py-2.5 rounded-2xl bg-[#EEF5F1] text-[#2E5E44] font-bold text-xs"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.code} job={job} />
            ))}
          </div>
        )}

      </section>

      {/* WhatsApp Bot Feature Banner */}
      <section className="py-16 bg-gradient-to-br from-[#1B2B22] via-[#16231C] to-[#121B16] border-t border-b border-[#2E4537] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            <div className="md:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#283F32] text-[#8FD4B1] text-xs font-bold border border-[#3A5A48]">
                <Bot className="w-4 h-4" />
                <span>أتمتة ذكية بالكامل</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#F4F9F6]">
                هل أنت صاحب عمل أو شركة بالسويس؟ انشر وظيفتك فوراً عبر الواتساب!
              </h2>
              <p className="text-xs sm:text-sm text-[#C4D9CD] leading-relaxed">
                لا داعي لملء استمارات أو فتح لابتوب! أرسل رسالة نصية عادية بالوظيفة والراتب لرقم البوت، وسيقوم النظام الذكي بتنظيمها ونشرها على الموقع وتوجيه المتقدمين لك في ثوانٍ.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="bg-[#1D2E24]/80 border border-[#2E4738] p-3 rounded-2xl">
                  <span className="font-bold text-[#8FD4B1] block mb-1">1. أرسل الرسالة</span>
                  <span className="text-[#A5BEB1] text-[11px]">مطلوب فني في عتاقة بالسويس براتب 8000</span>
                </div>
                <div className="bg-[#1D2E24]/80 border border-[#2E4738] p-3 rounded-2xl">
                  <span className="font-bold text-[#8FD4B1] block mb-1">2. استخراج تلقائي</span>
                  <span className="text-[#A5BEB1] text-[11px]">البوت يفرز البيانات ويطلب تأكيدك</span>
                </div>
                <div className="bg-[#1D2E24]/80 border border-[#2E4738] p-3 rounded-2xl">
                  <span className="font-bold text-[#8FD4B1] block mb-1">3. نشر فوري</span>
                  <span className="text-[#A5BEB1] text-[11px]">رابط مباشر يبدأ استقبال المتقدمين</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex justify-center md:justify-end">
              <a
                href={botLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-5 rounded-2xl bg-[#2E7D59] hover:bg-[#378F67] text-white font-black text-sm shadow-lg shadow-[#2E7D59]/30 transition-all flex items-center gap-3 active:scale-95"
              >
                <MessageSquare className="w-6 h-6" />
                <span>تحدث مع بوت الوظائف 🤖</span>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#F5F2EB]/60 dark:bg-[#0F1411] border-t border-stone-200/80 dark:border-[#26332C] py-12 text-stone-600 dark:text-stone-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-200 dark:border-[#26332C] pb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#3A604D] text-white flex items-center justify-center font-black">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="font-black text-stone-900 dark:text-[#E4EBE7] text-base">منصة شُغل - دليل وظائف وشركات السويس</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
              <Link href="/employers" className="text-emerald-700 dark:text-emerald-400 hover:underline transition-colors">
                للشركات (انشر وظيفة مجاناً)
              </Link>
              <span>•</span>
              <Link href="/abroad" className="hover:text-[#3A604D] transition-colors">
                وظائف الخارج
              </Link>
              <span>•</span>
              <Link href="/companies" className="hover:text-[#3A604D] transition-colors">
                دليل الشركات
              </Link>
              <span>•</span>
              <Link href="/" className="hover:text-[#3A604D] transition-colors">
                أحدث الوظائف
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
            <p>© {new Date().getFullYear()} منصة شغل. جميع الحقوق محفوظة.</p>
            <p>منصة سحابية متخصصة في التوظيف السريع والربط المباشر مع أصحاب الأعمال والشركات.</p>
          </div>

          <div className="pt-4 border-t border-stone-200/80 dark:border-[#26332C] text-center text-xs text-stone-500 dark:text-stone-400">
            <span>تم التصميم والإنشاء بواسطة </span>
            <a
              href="https://ebnywep.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#3A604D] dark:text-[#82C3A3] hover:underline font-bold underline-offset-4 transition-colors"
            >
              EbnyWep
            </a>
          </div>

        </div>
      </footer>

      {/* Post Job Modal */}
      <PostJobModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onJobAdded={() => fetchJobs()}
      />

    </div>
  );
}
