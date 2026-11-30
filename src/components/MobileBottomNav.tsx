'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Plane, Building2, PlusCircle, Search } from 'lucide-react';

export default function MobileBottomNav() {
  const pathname = usePathname();

  // Don't show bottom nav inside admin dashboard
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isHome = pathname === '/';
  const isAbroad = pathname === '/abroad';
  const isCompanies = pathname?.startsWith('/companies');

  const scrollToSearch = (e: React.MouseEvent) => {
    if (isHome) {
      e.preventDefault();
      const el = document.querySelector('input[type="text"]');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el as HTMLElement).focus();
      }
    }
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#FAF8F5]/95 dark:bg-[#131916]/95 backdrop-blur-lg border-t border-stone-200/90 dark:border-[#26332C] px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 6px)' }}
    >
      <div className="max-w-md mx-auto grid grid-cols-4 items-center">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
            isHome
              ? 'text-[#2E5E44] dark:text-[#82C3A3] font-black'
              : 'text-stone-500 dark:text-stone-400 font-medium hover:text-stone-900'
          }`}
        >
          <div
            className={`w-9 h-7 rounded-full flex items-center justify-center transition-all ${
              isHome ? 'bg-[#EEF5F1] dark:bg-[#1A2820]' : ''
            }`}
          >
            <Home className="w-4 h-4" />
          </div>
          <span className="text-[10px] mt-0.5">وظائف مصر</span>
        </Link>

        {/* Abroad */}
        <Link
          href="/abroad"
          className={`relative flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
            isAbroad
              ? 'text-amber-600 dark:text-amber-400 font-black'
              : 'text-stone-500 dark:text-stone-400 font-medium hover:text-stone-900'
          }`}
        >
          <span className="absolute -top-1 right-2 text-[8px] bg-amber-600 text-white font-extrabold px-1 rounded-full">
            جديد
          </span>
          <div
            className={`w-9 h-7 rounded-full flex items-center justify-center transition-all ${
              isAbroad ? 'bg-amber-100/60 dark:bg-amber-950/60' : ''
            }`}
          >
            <Plane className="w-4 h-4" />
          </div>
          <span className="text-[10px] mt-0.5">الخارج</span>
        </Link>

        {/* Search */}
        <Link
          href="/"
          onClick={scrollToSearch}
          className="flex flex-col items-center justify-center py-1 rounded-2xl text-stone-500 dark:text-stone-400 font-medium hover:text-stone-900 transition-all"
        >
          <div className="w-9 h-7 rounded-full flex items-center justify-center">
            <Search className="w-4 h-4" />
          </div>
          <span className="text-[10px] mt-0.5">بحث</span>
        </Link>

        {/* Companies */}
        <Link
          href="/companies"
          className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-all ${
            isCompanies
              ? 'text-[#2E5E44] dark:text-[#82C3A3] font-black'
              : 'text-stone-500 dark:text-stone-400 font-medium hover:text-stone-900'
          }`}
        >
          <div
            className={`w-9 h-7 rounded-full flex items-center justify-center transition-all ${
              isCompanies ? 'bg-[#EEF5F1] dark:bg-[#1A2820]' : ''
            }`}
          >
            <Building2 className="w-4 h-4" />
          </div>
          <span className="text-[10px] mt-0.5">دليل الشركات</span>
        </Link>
      </div>
    </nav>
  );
}
