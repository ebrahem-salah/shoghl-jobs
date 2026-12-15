import { safeJsonLd } from '@/lib/safeJsonLd';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import MobileBottomNav from '@/components/MobileBottomNav';
import { SiteSettingsProvider } from '@/components/SiteSettingsProvider';
import { LanguageProvider } from '@/lib/i18n';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#131916' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'منصة شُغل | محرك وظائف مصر والوظائف بالخارج للمصريين',
    template: '%s | منصة شُغل للتوظيف',
  },
  description:
    'دليلك الأكبر لجميع وظائف مصر والشركات ومدارس اللغات والدولية، مع قسم حصري لفرص العمل بالخارج للمصريين في الخليج وألمانيا. تقديم فوري وتنبيهات يومية موثقة.',
  keywords: [
    'وظائف مصر',
    'وظائف السويس',
    'وظائف القاهرة',
    'وظائف مدارس خاصة ودولية',
    'وظائف بنوك',
    'وظائف بالخارج للمصريين',
    'وظائف السعودية',
    'وظائف الإمارات',
    'وظائف قطر',
    'شغل',
    'فرص عمل اليوم',
    'توظيف مباشر',
  ],
  authors: [{ name: 'منصة شُغل للتوظيف', url: APP_URL }],
  creator: 'شُغل',
  publisher: 'منصة شُغل للتوظيف والخدمات المهنية',
  applicationName: 'شُغل',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: APP_URL,
    siteName: 'منصة شُغل للتوظيف',
    title: 'منصة شُغل | محرك وظائف مصر والوظائف بالخارج للمصريين',
    description:
      'محرك البحث الرائد لجميع شواغر الشركات والمدارس والمصانع بمصر، وفرص العمل الحصرية للمصريين في السعودية والخليج وأوروبا.',
    images: [
      {
        url: '/icons/icon-512.png',
        width: 512,
        height: 512,
        alt: 'شعار منصة شُغل للتوظيف',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'منصة شُغل | محرك وظائف مصر والوظائف بالخارج',
    description:
      'تصفح آلاف الوظائف اليومية في جميع محافظات مصر وفرص التعاقد بالخارج مع تقديم مباشر وتنبيهات فورية.',
    images: ['/icons/icon-512.png'],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || 'YOUR_GOOGLE_VERIFICATION_CODE_HERE',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'شُغل للوظائف',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Schema.org Structured Data
  const jsonLdWebsite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'منصة شُغل للتوظيف',
    url: APP_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${APP_URL}/?keyword={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'ar-EG',
  };

  const jsonLdOrganization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'شُغل للتوظيف',
    url: APP_URL,
    logo: `${APP_URL}/icons/icon-512.png`,
    description:
      'المنصة الشاملة لفرص العمل في جمهورية مصر العربية والتعاقدات الرسمية بالخارج للمصريين.',
    sameAs: ['https://facebook.com/1461158253750873', 'https://t.me/Jobs_Suez_bot'],
  };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        {/* Schema.org Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLdWebsite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLdOrganization) }}
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#222B26] dark:bg-[#131916] dark:text-[#E4EBE7] font-sans antialiased selection:bg-[#3A604D] selection:text-white pb-16 md:pb-0">
        <LanguageProvider>
          <SiteSettingsProvider>
            {children}
            <PWAInstallPrompt />
            <MobileBottomNav />
          </SiteSettingsProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
