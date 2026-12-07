import type { Metadata } from "next";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyBottomBar from "@/components/StickyBottomBar";

export const metadata: Metadata = {
  metadataBase: new URL('https://xn--9n2b17ct9ctte97j.net'),
  title: '공무원 전용 무빈소 장례 서비스 - (주)공무원라이프 무빈소장례',
  description: '대한민국 공무원노조 공식 협약 전문 의전. 현직·퇴직 공무원 및 직계가족을 위한 추가 비용 없는 100% 후불제 정찰제 무빈소 가족장 서비스를 제공합니다.',
  keywords: ['공무원 전용 무빈소 장례', '공무원 무빈소장례', '무빈소장례', '무빈소장례비용', '공무원 가족장', '후불제상조', '공무원라이프'],
  alternates: {
    canonical: 'https://xn--9n2b17ct9ctte97j.net',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/favicon.png',
  },
  openGraph: {
    title: '공무원 전용 무빈소 장례 서비스 - (주)공무원라이프 무빈소장례',
    description: '대한민국 공무원노조 공식 협약 전문 의전. 현직·퇴직 공무원 및 직계가족을 위한 추가 비용 없는 100% 후불제 정찰제 무빈소 가족장 서비스를 제공합니다.',
    url: 'https://xn--9n2b17ct9ctte97j.net',
    siteName: '(주)공무원라이프 무빈소장례',
    images: [
      {
        url: 'https://xn--9n2b17ct9ctte97j.net/images/og-mubinso.jpg',
        width: 1200,
        height: 630,
        alt: '공무원 전용 무빈소 장례 서비스 - (주)공무원라이프 무빈소장례 대표 이미지',
      },
    ],
    locale: 'ko_KR',
    type: 'website',
  },
  verification: {
    other: {
      'naver-site-verification': '9311aef667e0c3155d8b14c354266450bac27899',
    },
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["FuneralHome", "LocalBusiness"],
  "name": "공무원라이프 무빈소장례",
  "alternateName": "공무원라이프 무빈소장례사업부",
  "description": "공무원 노조 공식 협약 기준 100% 후불제 무빈소 장례 및 가족장 전문 상조 브랜드",
  "image": "https://xn--9n2b17ct9ctte97j.net/images/og-mubinso.jpg",
  "telephone": "02-477-8379",
  "url": "https://xn--9n2b17ct9ctte97j.net/",
  "priceRange": "₩1,200,000 - ₩1,300,000",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "하남대로 947, A동 401호(풍산동, 하남테크노밸리U1센터)",
    "addressLocality": "하남시",
    "addressRegion": "경기도",
    "postalCode": "12918",
    "addressCountry": "KR",
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": "37.5458",
    "longitude": "127.2037"
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "00:00",
      "closes": "23:59"
    }
  ],
  "sameAs": [
    "https://blog.naver.com/officialslife",
    "https://pf.kakao.com/_NpBqxb/friend",
    "https://www.instagram.com/officialslife",
    "https://www.facebook.com/officialslife"
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/favicon.png" type="image/png" sizes="192x192" />
        <link rel="icon" href="/favicon.png" type="image/png" sizes="512x512" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
      </head>
      <body className="pt-20 pb-16 md:pb-0">
        <Header />
        {children}
        <Footer />
        <StickyBottomBar />
      </body>
    </html>
  );
}
