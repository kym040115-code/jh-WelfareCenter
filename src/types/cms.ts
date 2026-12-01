export type PostCategory = '공지사항' | '프로그램 소식' | '건강정보' | '복지용구 안내';

export interface PostItem {
  id: string;
  title: string;
  category: PostCategory;
  summary: string;
  content: string;
  imageUrl: string;
  author: string;
  publishedAt: string;
  featured: boolean;
  status: 'published' | 'draft';
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  badgeText: string;
}

export interface ProgramScheduleItem {
  id: string;
  time: string;
  title: string;
  description: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  benefitType: '구매' | '대여' | '구매·대여';
  copayGuide: string;
  description: string;
  specs: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  serviceType: '주야간보호센터' | '노인공동생활가정' | '복지용구' | '장기요양등급 상담';
  message: string;
  createdAt: string;
  status: '대기중' | '상담완료';
  adminNote: string;
}

export interface ThemeConfig {
  presetId: string;
  backgroundColor: string;
  surfaceColor: string;
  cardColor: string;
  textColor: string;
  mutedTextColor: string;
  accentColor: string;
  accentHoverColor: string;
  borderColor: string;
  headingFont: string;
  bodyFont: string;
  radiusScale: 'sharp' | 'balanced' | 'soft';
}

export interface SiteInfo {
  centerName: string;
  tagline: string;
  representative: string;
  phone: string;
  address: string;
  operatingHours: string;
  certificationText: string;
  footerNotice: string;
}

export interface HeroContent {
  kicker: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  heroImageUrl: string;
  metrics: {
    id: string;
    value: string;
    label: string;
  }[];
}

export interface AboutContent {
  sectionLabel: string;
  headline: string;
  message: string;
  quote: string;
  pillars: {
    id: string;
    title: string;
    description: string;
  }[];
}

export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl: string;
  robotsIndex: boolean;
  organizationType: 'LocalBusiness' | 'MedicalOrganization';
}

export interface SocialConfig {
  kakaoChannelUrl: string;
  naverBlogUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  mapShareUrl: string;
}

export interface SectionVisibility {
  about: boolean;
  services: boolean;
  programs: boolean;
  equipment: boolean;
  posts: boolean;
  consultation: boolean;
}

export interface SiteData {
  siteInfo: SiteInfo;
  theme: ThemeConfig;
  hero: HeroContent;
  about: AboutContent;
  services: ServiceItem[];
  programs: ProgramScheduleItem[];
  equipments: EquipmentItem[];
  posts: PostItem[];
  seo: SeoConfig;
  social: SocialConfig;
  visibility: SectionVisibility;
  updatedAt: string;
}

export interface AdminStatusResponse {
  configured: boolean;
  usingEnvSecret: boolean;
  claimedEmailHint: string | null;
}

export interface AuthSession {
  token: string;
  email: string;
  expiresAt: number;
}
