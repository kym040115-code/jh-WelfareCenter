import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Share2,
  X,
} from 'lucide-react';
import type { PostCategory, PostItem, SiteData } from '../types/cms';
import { ResilientImage } from './ResilientImage';

interface PublicSiteProps {
  siteData: SiteData;
  isAdminLoggedIn: boolean;
  onOpenAdmin: () => void;
}

const POST_CATEGORIES: Array<'전체' | PostCategory> = [
  '전체',
  '공지사항',
  '프로그램 소식',
  '건강정보',
  '복지용구 안내',
];

export function PublicSite({ siteData, isAdminLoggedIn, onOpenAdmin }: PublicSiteProps) {
  const { siteInfo, theme, hero, about, services, programs, equipments, posts, social, visibility } =
    siteData;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [equipFilter, setEquipFilter] = useState<'전체' | '대여' | '구매'>('전체');
  const [postCategory, setPostCategory] = useState<'전체' | PostCategory>('전체');
  const [postSearch, setPostSearch] = useState('');
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Consultation form state
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryService, setInquiryService] = useState<
    '주야간보호센터' | '노인공동생활가정' | '복지용구' | '장기요양등급 상담'
  >('주야간보호센터');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryError, setInquiryError] = useState('');
  const [inquirySuccess, setInquirySuccess] = useState(false);

  const radiusPx =
    theme.radiusScale === 'sharp' ? '4px' : theme.radiusScale === 'soft' ? '16px' : '10px';
  const innerRadiusPx =
    theme.radiusScale === 'sharp' ? '2px' : theme.radiusScale === 'soft' ? '10px' : '6px';

  const publishedPosts = useMemo(
    () => posts.filter((p) => p.status === 'published'),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return publishedPosts.filter((post) => {
      const catOk = postCategory === '전체' || post.category === postCategory;
      const searchOk =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [publishedPosts, postCategory, postSearch]);

  const filteredEquipments = useMemo(() => {
    if (equipFilter === '전체') return equipments;
    return equipments.filter((eq) => eq.benefitType.includes(equipFilter));
  }, [equipments, equipFilter]);

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setInquiryError('');
    setInquirySuccess(false);
    setInquirySubmitting(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inquiryName.trim(),
          phone: inquiryPhone.trim(),
          serviceType: inquiryService,
          message: inquiryMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInquiryError(data.error || '상담 신청 중 오류가 발생했습니다.');
        return;
      }
      setInquirySuccess(true);
      setInquiryName('');
      setInquiryPhone('');
      setInquiryMessage('');
    } catch {
      setInquiryError('네트워크 연결을 확인하신 후 다시 시도해 주세요.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  const handleRequestEquipmentConsult = (itemName: string) => {
    setInquiryService('복지용구');
    setInquiryMessage(`[복지용구 상담] ${itemName} 급여 적용 및 본인부담금 안내를 요청합니다.`);
    const el = document.getElementById('consultation');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const activeSocialLinks = [
    { label: '카카오톡 채널', url: social.kakaoChannelUrl },
    { label: '네이버 블로그', url: social.naverBlogUrl },
    { label: '인스타그램', url: social.instagramUrl },
    { label: '유튜브', url: social.youtubeUrl },
  ].filter((item) => item.url && item.url.startsWith('http'));

  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        fontFamily: `'${theme.bodyFont}', sans-serif`,
      }}
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${theme.backgroundColor}EB`,
          borderColor: theme.borderColor,
        }}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <a
            href="#top"
            className="text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0"
            style={{
              fontFamily: `'${theme.headingFont}', serif`,
              color: theme.textColor,
            }}
          >
            {siteInfo.centerName}
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="주요 메뉴"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
            style={{ color: theme.mutedTextColor }}
          >
            <a
              href="#about"
              className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 hover:opacity-90"
            >
              센터소개
            </a>
            <a
              href="#services"
              className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 hover:opacity-90"
            >
              주요서비스
            </a>
            <a
              href="#equipment"
              className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 hover:opacity-90"
            >
              복지용구
            </a>
            <a
              href="#posts"
              className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 hover:opacity-90"
            >
              센터소식
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: isAdminLoggedIn ? theme.accentColor : theme.mutedTextColor }}
            >
              {isAdminLoggedIn ? '관리자 대시보드' : '관리자'}
            </button>
          </nav>

          {/* Zone 3: 1 primary action (desktop) / Mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#consultation"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: theme.accentColor,
                borderRadius: innerRadiusPx,
              }}
            >
              상담 신청
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2.5 rounded-lg border"
              style={{ borderColor: theme.borderColor, color: theme.textColor }}
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div
            className="md:hidden border-t px-5 py-4 space-y-2"
            style={{
              backgroundColor: theme.cardColor,
              borderColor: theme.borderColor,
            }}
          >
            {[
              { href: '#about', label: '센터소개' },
              { href: '#services', label: '주요서비스' },
              { href: '#equipment', label: '복지용구' },
              { href: '#posts', label: '센터소식' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-base font-medium border-b"
                style={{ borderColor: theme.borderColor }}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-left py-2.5 text-base font-medium border-b"
              style={{ borderColor: theme.borderColor, color: theme.accentColor }}
            >
              {isAdminLoggedIn ? '관리자 대시보드 열기' : '관리자 로그인'}
            </button>
            <a
              href="#consultation"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 flex items-center justify-center w-full py-3 text-base font-semibold text-white"
              style={{
                backgroundColor: theme.accentColor,
                borderRadius: innerRadiusPx,
              }}
            >
              무료 상담 신청하기
            </a>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center py-2">
                <p
                  className="text-sm font-medium tracking-wide mb-3"
                  style={{ color: theme.accentColor }}
                >
                  {hero.kicker}
                </p>
                <h1
                  className="font-semibold tracking-tight leading-[1.35] mb-5 break-keep"
                  style={{
                    fontSize: 'clamp(1.65rem, 2.45vw, 2.35rem)',
                    fontFamily: `'${theme.headingFont}', 'Noto Sans KR', sans-serif`,
                  }}
                >
                  {hero.headline}
                </h1>
                <p
                  className="text-base sm:text-[17px] leading-relaxed mb-7 max-w-[50ch] break-keep"
                  style={{ color: theme.mutedTextColor }}
                >
                  {hero.subheadline}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#consultation"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white transition-transform duration-150 active:scale-[0.98] whitespace-nowrap shrink-0"
                    style={{
                      backgroundColor: theme.accentColor,
                      borderRadius: innerRadiusPx,
                    }}
                  >
                    <span>{hero.primaryCtaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#services"
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm sm:text-base font-medium border transition-colors hover:bg-black/[0.03] whitespace-nowrap shrink-0"
                    style={{
                      borderColor: theme.borderColor,
                      color: theme.textColor,
                      borderRadius: innerRadiusPx,
                    }}
                  >
                    {hero.secondaryCtaLabel}
                  </a>
                </div>

                <div
                  className="mt-8 pt-6 border-t flex flex-wrap items-center gap-x-6 gap-y-2 text-sm tabular-nums"
                  style={{ borderColor: theme.borderColor, color: theme.mutedTextColor }}
                >
                  <a
                    href={`tel:${siteInfo.phone.replace(/[^0-9]/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                    style={{ color: theme.textColor }}
                  >
                    <Phone className="w-4 h-4" style={{ color: theme.accentColor }} />
                    <span>대표전화 {siteInfo.phone}</span>
                  </a>
                  <span aria-hidden="true">·</span>
                  <span>{siteInfo.certificationText}</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div
                  className="h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden border"
                  style={{
                    borderRadius: radiusPx,
                    borderColor: theme.borderColor,
                    backgroundColor: theme.surfaceColor,
                  }}
                >
                  <ResilientImage
                    src={hero.heroImageUrl}
                    alt={`${siteInfo.centerName} 실내 돌봄 공간 전경`}
                    className="w-full h-full object-cover"
                    accentColor={theme.accentColor}
                    surfaceColor={theme.surfaceColor}
                    fallbackTitle={siteInfo.centerName}
                  />
                </div>
              </div>
            </div>

            {/* 4-column full-width metrics row below hero split */}
            <div
              className="mt-10 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border overflow-hidden"
              style={{
                backgroundColor: theme.cardColor,
                borderColor: theme.borderColor,
                borderRadius: radiusPx,
              }}
            >
              {hero.metrics.map((metric, idx) => (
                <div
                  key={metric.id}
                  className={`p-5 sm:p-6 ${idx > 0 ? 'border-t sm:border-t-0 sm:border-l' : ''}`}
                  style={{ borderColor: theme.borderColor }}
                >
                  <p
                    className="text-lg sm:text-xl font-bold tabular-nums mb-1"
                    style={{ color: theme.accentColor }}
                  >
                    {metric.value}
                  </p>
                  <p className="text-sm" style={{ color: theme.mutedTextColor }}>
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About / Philosophy Section */}
        {visibility.about && (
          <section
            id="about"
            className="py-16 sm:py-20 border-t"
            style={{ backgroundColor: theme.surfaceColor, borderColor: theme.borderColor }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5">
                  <p
                    className="text-sm font-semibold mb-3"
                    style={{ color: theme.accentColor }}
                  >
                    {about.sectionLabel}
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-semibold leading-snug mb-5"
                    style={{ fontFamily: `'${theme.headingFont}', serif` }}
                  >
                    {about.headline}
                  </h2>
                  <p
                    className="text-base leading-relaxed mb-6"
                    style={{ color: theme.mutedTextColor }}
                  >
                    {about.message}
                  </p>
                  <blockquote
                    className="p-5 border text-sm sm:text-base font-medium leading-relaxed"
                    style={{
                      backgroundColor: theme.cardColor,
                      borderColor: theme.borderColor,
                      borderRadius: innerRadiusPx,
                    }}
                  >
                    {about.quote}
                  </blockquote>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 gap-4">
                  {about.pillars.map((pillar, index) => (
                    <div
                      key={pillar.id}
                      className="p-6 border"
                      style={{
                        backgroundColor: theme.cardColor,
                        borderColor: theme.borderColor,
                        borderRadius: radiusPx,
                      }}
                    >
                      <div className="flex items-baseline gap-3 mb-2">
                        <span
                          className="text-sm font-semibold tabular-nums"
                          style={{ color: theme.accentColor }}
                        >
                          0{index + 1}.
                        </span>
                        <h3
                          className="text-lg font-semibold"
                          style={{ fontFamily: `'${theme.headingFont}', serif` }}
                        >
                          {pillar.title}
                        </h3>
                      </div>
                      <p
                        className="text-sm sm:text-base leading-relaxed pl-7"
                        style={{ color: theme.mutedTextColor }}
                      >
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Core Services Section */}
        {visibility.services && (
          <section id="services" className="py-16 sm:py-24 border-t" style={{ borderColor: theme.borderColor }}>
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="max-w-2xl mb-12 sm:mb-16">
                <p className="text-sm font-semibold mb-2" style={{ color: theme.accentColor }}>
                  통합 어르신 돌봄 안내
                </p>
                <h2
                  className="text-2xl sm:text-4xl font-semibold leading-snug"
                  style={{ fontFamily: `'${theme.headingFont}', serif` }}
                >
                  어르신의 건강 상태와 생활 방식에 맞춘 3대 전문 복지 서비스
                </h2>
              </div>

              <div className="space-y-12 sm:space-y-16">
                {services.map((service, index) => {
                  const isReversed = index % 2 === 1;
                  return (
                    <article
                      key={service.id}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch border p-5 sm:p-8"
                      style={{
                        backgroundColor: theme.cardColor,
                        borderColor: theme.borderColor,
                        borderRadius: radiusPx,
                      }}
                    >
                      <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : ''}`}>
                        <div
                          className="aspect-[4/3] lg:h-full overflow-hidden border"
                          style={{
                            borderColor: theme.borderColor,
                            borderRadius: innerRadiusPx,
                            backgroundColor: theme.surfaceColor,
                          }}
                        >
                          <ResilientImage
                            src={service.imageUrl}
                            alt={service.title}
                            className="w-full h-full object-cover"
                            accentColor={theme.accentColor}
                            surfaceColor={theme.surfaceColor}
                            fallbackTitle={service.title}
                          />
                        </div>
                      </div>

                      <div
                        className={`lg:col-span-6 flex flex-col justify-center ${
                          isReversed ? 'lg:order-1' : ''
                        }`}
                      >
                        <div
                          className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium mb-3"
                          style={{ color: theme.accentColor }}
                        >
                          <span className="tabular-nums">{service.number}</span>
                          <span aria-hidden="true">·</span>
                          <span>{service.badgeText}</span>
                        </div>

                        <h3
                          className="text-2xl sm:text-3xl font-semibold mb-2"
                          style={{ fontFamily: `'${theme.headingFont}', serif` }}
                        >
                          {service.title}
                        </h3>
                        <p
                          className="text-sm font-medium mb-4"
                          style={{ color: theme.mutedTextColor }}
                        >
                          {service.subtitle}
                        </p>
                        <p
                          className="text-base leading-relaxed mb-6"
                          style={{ color: theme.textColor }}
                        >
                          {service.description}
                        </p>

                        <ul className="space-y-2.5 mb-7">
                          {service.highlights.map((item, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base">
                              <Check
                                className="w-4 h-4 mt-1 shrink-0"
                                style={{ color: theme.accentColor }}
                              />
                              <span style={{ color: theme.mutedTextColor }}>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <div>
                          <a
                            href="#consultation"
                            onClick={() => {
                              if (service.id.includes('daycare')) setInquiryService('주야간보호센터');
                              else if (service.id.includes('group')) setInquiryService('노인공동생활가정');
                              else setInquiryService('복지용구');
                            }}
                            className="inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-4"
                            style={{ color: theme.accentColor }}
                          >
                            <span>{service.title} 입소·이용 상담하기</span>
                            <ArrowRight className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Daily Program Schedule */}
        {visibility.programs && (
          <section
            id="programs"
            className="py-16 sm:py-20 border-t"
            style={{ backgroundColor: theme.surfaceColor, borderColor: theme.borderColor }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-semibold mb-2" style={{ color: theme.accentColor }}>
                    주야간보호 하루 일과
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-semibold"
                    style={{ fontFamily: `'${theme.headingFont}', serif` }}
                  >
                    규칙적이고 활기찬 어르신의 하루 시간표
                  </h2>
                </div>
                <p className="text-sm tabular-nums" style={{ color: theme.mutedTextColor }}>
                  {siteInfo.operatingHours}
                </p>
              </div>

              <div
                className="border divide-y overflow-hidden"
                style={{
                  backgroundColor: theme.cardColor,
                  borderColor: theme.borderColor,
                  borderRadius: radiusPx,
                }}
              >
                {programs.map((program) => (
                  <div
                    key={program.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 p-5 sm:p-6 items-baseline"
                    style={{ borderColor: theme.borderColor }}
                  >
                    <div
                      className="md:col-span-3 text-sm sm:text-base font-semibold tabular-nums"
                      style={{ color: theme.accentColor }}
                    >
                      {program.time}
                    </div>
                    <div className="md:col-span-4 text-base sm:text-lg font-semibold">
                      {program.title}
                    </div>
                    <div
                      className="md:col-span-5 text-sm sm:text-base leading-relaxed"
                      style={{ color: theme.mutedTextColor }}
                    >
                      {program.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Welfare Equipment Showcase */}
        {visibility.equipment && (
          <section id="equipment" className="py-16 sm:py-24 border-t" style={{ borderColor: theme.borderColor }}>
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                  <p className="text-sm font-semibold mb-2" style={{ color: theme.accentColor }}>
                    노인장기요양보험 급여 적용
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-semibold"
                    style={{ fontFamily: `'${theme.headingFont}', serif` }}
                  >
                    맞춤형 복지용구 안내 (구매 · 대여)
                  </h2>
                </div>

                {/* Interactive segmented filter tabs */}
                <div
                  className="inline-flex items-center gap-1 p-1 border self-start"
                  style={{
                    backgroundColor: theme.surfaceColor,
                    borderColor: theme.borderColor,
                    borderRadius: innerRadiusPx,
                  }}
                >
                  {(['전체', '대여', '구매'] as const).map((tab) => {
                    const active = equipFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setEquipFilter(tab)}
                        className="px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        style={{
                          backgroundColor: active ? theme.cardColor : 'transparent',
                          color: active ? theme.accentColor : theme.mutedTextColor,
                          borderRadius: innerRadiusPx,
                        }}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEquipments.map((item) => (
                  <div
                    key={item.id}
                    className="p-6 border flex flex-col justify-between"
                    style={{
                      backgroundColor: theme.cardColor,
                      borderColor: theme.borderColor,
                      borderRadius: radiusPx,
                    }}
                  >
                    <div>
                      <div
                        className="flex items-center gap-2 text-xs font-medium mb-2 tabular-nums"
                        style={{ color: theme.accentColor }}
                      >
                        <span>급여 구분: {item.benefitType}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ color: theme.mutedTextColor }}>{item.copayGuide}</span>
                      </div>
                      <h3
                        className="text-lg font-semibold mb-2.5"
                        style={{ fontFamily: `'${theme.headingFont}', serif` }}
                      >
                        {item.name}
                      </h3>
                      <p
                        className="text-sm leading-relaxed mb-4"
                        style={{ color: theme.mutedTextColor }}
                      >
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t" style={{ borderColor: theme.borderColor }}>
                      <p className="text-xs mb-3" style={{ color: theme.mutedTextColor }}>
                        {item.specs}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRequestEquipmentConsult(item.name)}
                        className="text-sm font-semibold inline-flex items-center gap-1.5 hover:underline underline-offset-4 cursor-pointer"
                        style={{ color: theme.accentColor }}
                      >
                        <span>급여 대상 여부 상담하기</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Center News & Posts Board */}
        {visibility.posts && (
          <section
            id="posts"
            className="py-16 sm:py-24 border-t"
            style={{ backgroundColor: theme.surfaceColor, borderColor: theme.borderColor }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
                <div>
                  <p className="text-sm font-semibold mb-2" style={{ color: theme.accentColor }}>
                    센터 소식 및 복지 정보
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-semibold"
                    style={{ fontFamily: `'${theme.headingFont}', serif` }}
                  >
                    공지사항과 프로그램 이야기
                  </h2>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative">
                    <Search
                      className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: theme.mutedTextColor }}
                    />
                    <input
                      type="search"
                      value={postSearch}
                      onChange={(e) => setPostSearch(e.target.value)}
                      placeholder="게시글 검색..."
                      aria-label="게시글 검색"
                      className="pl-9 pr-3 py-2 text-sm border w-full sm:w-52 focus:outline-none"
                      style={{
                        backgroundColor: theme.cardColor,
                        borderColor: theme.borderColor,
                        borderRadius: innerRadiusPx,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 mb-8">
                {POST_CATEGORIES.map((cat) => {
                  const active = postCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPostCategory(cat)}
                      className="px-4 py-2 text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: active ? theme.accentColor : theme.cardColor,
                        borderColor: active ? theme.accentColor : theme.borderColor,
                        color: active ? '#FFFFFF' : theme.textColor,
                        borderRadius: innerRadiusPx,
                      }}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredPosts.length === 0 ? (
                <div
                  className="p-12 text-center border"
                  style={{
                    backgroundColor: theme.cardColor,
                    borderColor: theme.borderColor,
                    borderRadius: radiusPx,
                  }}
                >
                  <p className="text-base font-medium mb-2">검색 조건에 맞는 게시글이 없습니다.</p>
                  <p className="text-sm" style={{ color: theme.mutedTextColor }}>
                    다른 카테고리를 선택하거나 검색어를 초기화해 보세요.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredPosts.map((post) => (
                    <article
                      key={post.id}
                      className="border overflow-hidden flex flex-col cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                      style={{
                        backgroundColor: theme.cardColor,
                        borderColor: theme.borderColor,
                        borderRadius: radiusPx,
                      }}
                      onClick={() => setActivePost(post)}
                    >
                      <div
                        className="aspect-[16/9] overflow-hidden border-b"
                        style={{ borderColor: theme.borderColor }}
                      >
                        <ResilientImage
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover"
                          accentColor={theme.accentColor}
                          surfaceColor={theme.surfaceColor}
                          fallbackTitle={post.title}
                        />
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div
                            className="flex flex-wrap items-center gap-2 text-xs mb-2.5 tabular-nums"
                            style={{ color: theme.mutedTextColor }}
                          >
                            <span style={{ color: theme.accentColor }} className="font-semibold">
                              {post.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{post.publishedAt}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.author}</span>
                          </div>
                          <h3
                            className="text-xl font-semibold leading-snug mb-2.5"
                            style={{ fontFamily: `'${theme.headingFont}', serif` }}
                          >
                            {post.title}
                          </h3>
                          <p
                            className="text-sm leading-relaxed line-clamp-2"
                            style={{ color: theme.mutedTextColor }}
                          >
                            {post.summary}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t flex items-center justify-between" style={{ borderColor: theme.borderColor }}>
                          <span className="text-sm font-semibold" style={{ color: theme.accentColor }}>
                            자세히 읽기
                          </span>
                          <ArrowRight className="w-4 h-4" style={{ color: theme.accentColor }} />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Consultation & Location Section */}
        {visibility.consultation && (
          <section id="consultation" className="py-16 sm:py-24 border-t" style={{ borderColor: theme.borderColor }}>
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-sm font-semibold mb-2" style={{ color: theme.accentColor }}>
                      입소 · 방문 · 복지용구 상담
                    </p>
                    <h2
                      className="text-2xl sm:text-3xl font-semibold leading-snug mb-4"
                      style={{ fontFamily: `'${theme.headingFont}', serif` }}
                    >
                      편안한 마음으로 언제든 문의해 주세요
                    </h2>
                    <p className="text-base leading-relaxed" style={{ color: theme.mutedTextColor }}>
                      장기요양등급이 아직 없으셔도 걱정하지 마세요. 등급 신청 대행 안내부터 센터
                      견학, 복지용구 무료 상담까지 친절히 도와드립니다.
                    </p>
                  </div>

                  <div
                    className="p-6 border space-y-4"
                    style={{
                      backgroundColor: theme.cardColor,
                      borderColor: theme.borderColor,
                      borderRadius: radiusPx,
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 mt-0.5 shrink-0" style={{ color: theme.accentColor }} />
                      <div>
                        <p className="text-xs font-medium" style={{ color: theme.mutedTextColor }}>
                          대표 상담 전화
                        </p>
                        <a
                          href={`tel:${siteInfo.phone.replace(/[^0-9]/g, '')}`}
                          className="text-xl font-bold tabular-nums hover:underline"
                        >
                          {siteInfo.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 mt-0.5 shrink-0" style={{ color: theme.accentColor }} />
                      <div>
                        <p className="text-xs font-medium" style={{ color: theme.mutedTextColor }}>
                          오시는 길
                        </p>
                        <p className="text-base font-medium">{siteInfo.address}</p>
                        {social.mapShareUrl && (
                          <a
                            href={social.mapShareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold mt-1 hover:underline"
                            style={{ color: theme.accentColor }}
                          >
                            <span>지도에서 위치 보기</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t text-sm" style={{ borderColor: theme.borderColor }}>
                      <p style={{ color: theme.mutedTextColor }}>
                        대표자: <strong style={{ color: theme.textColor }}>{siteInfo.representative}</strong>
                      </p>
                      <p className="mt-1 tabular-nums" style={{ color: theme.mutedTextColor }}>
                        {siteInfo.operatingHours}
                      </p>
                    </div>
                  </div>

                  {/* Social Media Links */}
                  {activeSocialLinks.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2.5" style={{ color: theme.mutedTextColor }}>
                        공식 소셜 채널 연동
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeSocialLinks.map((soc) => (
                          <a
                            key={soc.label}
                            href={soc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors hover:bg-black/[0.03] whitespace-nowrap shrink-0"
                            style={{
                              backgroundColor: theme.cardColor,
                              borderColor: theme.borderColor,
                              borderRadius: innerRadiusPx,
                            }}
                          >
                            <MessageCircle className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                            <span>{soc.label}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Consultation Form */}
                <div
                  className="lg:col-span-7 p-6 sm:p-8 border"
                  style={{
                    backgroundColor: theme.cardColor,
                    borderColor: theme.borderColor,
                    borderRadius: radiusPx,
                  }}
                >
                  <h3
                    className="text-xl font-semibold mb-1.5"
                    style={{ fontFamily: `'${theme.headingFont}', serif` }}
                  >
                    온라인 빠른 상담 신청
                  </h3>
                  <p className="text-sm mb-6" style={{ color: theme.mutedTextColor }}>
                    연락처를 남겨주시면 담당 사회복지사가 신속히 연락드립니다.
                  </p>

                  {inquirySuccess && (
                    <div
                      className="mb-6 p-4 border text-sm font-medium flex items-start gap-2.5"
                      style={{
                        backgroundColor: `${theme.accentColor}12`,
                        borderColor: theme.accentColor,
                        borderRadius: innerRadiusPx,
                      }}
                    >
                      <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: theme.accentColor }} />
                      <div>
                        <p className="font-semibold">상담 신청이 정상적으로 접수되었습니다.</p>
                        <p className="mt-0.5 opacity-85">
                          확인 후 {siteInfo.phone} 번호로 빠르고 친절하게 연락드리겠습니다.
                        </p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleInquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="inq-name" className="block text-sm font-medium mb-1.5">
                          신청자(보호자) 성함
                        </label>
                        <input
                          id="inq-name"
                          type="text"
                          required
                          value={inquiryName}
                          onChange={(e) => setInquiryName(e.target.value)}
                          placeholder="예: 홍길동 보호자"
                          className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2"
                          style={{
                            backgroundColor: theme.backgroundColor,
                            borderColor: theme.borderColor,
                            borderRadius: innerRadiusPx,
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor="inq-phone" className="block text-sm font-medium mb-1.5">
                          연락처
                        </label>
                        <input
                          id="inq-phone"
                          type="tel"
                          required
                          value={inquiryPhone}
                          onChange={(e) => setInquiryPhone(e.target.value)}
                          placeholder="010-0000-0000"
                          className="w-full px-3.5 py-2.5 text-sm border tabular-nums focus:outline-none focus:ring-2"
                          style={{
                            backgroundColor: theme.backgroundColor,
                            borderColor: theme.borderColor,
                            borderRadius: innerRadiusPx,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="inq-service" className="block text-sm font-medium mb-1.5">
                        상담 희망 분야
                      </label>
                      <select
                        id="inq-service"
                        value={inquiryService}
                        onChange={(e) =>
                          setInquiryService(
                            e.target.value as
                              | '주야간보호센터'
                              | '노인공동생활가정'
                              | '복지용구'
                              | '장기요양등급 상담'
                          )
                        }
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.backgroundColor,
                          borderColor: theme.borderColor,
                          borderRadius: innerRadiusPx,
                        }}
                      >
                        <option value="주야간보호센터">주야간보호센터 이용·송영 문의</option>
                        <option value="노인공동생활가정">노인공동생활가정 입소 문의</option>
                        <option value="복지용구">복지용구 구매·대여 상담</option>
                        <option value="장기요양등급 상담">노인장기요양등급 신규 신청 상담</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="inq-msg" className="block text-sm font-medium mb-1.5">
                        상담 내용
                      </label>
                      <textarea
                        id="inq-msg"
                        rows={4}
                        value={inquiryMessage}
                        onChange={(e) => setInquiryMessage(e.target.value)}
                        placeholder="어르신의 연세, 거동 상태, 거주 지역(예: 문산읍), 희망 상담 시간 등을 편하게 적어주세요."
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2"
                        style={{
                          backgroundColor: theme.backgroundColor,
                          borderColor: theme.borderColor,
                          borderRadius: innerRadiusPx,
                        }}
                      />
                    </div>

                    {inquiryError && (
                      <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2">
                        {inquiryError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={inquirySubmitting}
                      className="w-full sm:w-auto px-7 py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-60 cursor-pointer"
                      style={{
                        backgroundColor: theme.accentColor,
                        borderRadius: innerRadiusPx,
                      }}
                    >
                      {inquirySubmitting ? '접수 중...' : '무료 상담 신청 접수하기'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Footer */}
      <footer
        className="border-t py-12"
        style={{ backgroundColor: theme.surfaceColor, borderColor: theme.borderColor }}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row justify-between gap-8 pb-8 border-b" style={{ borderColor: theme.borderColor }}>
            <div className="max-w-md">
              <p
                className="text-lg font-bold mb-2"
                style={{ fontFamily: `'${theme.headingFont}', serif` }}
              >
                {siteInfo.centerName}
              </p>
              <p className="text-sm leading-relaxed mb-3" style={{ color: theme.mutedTextColor }}>
                {siteInfo.footerNotice}
              </p>
              <p className="text-xs tabular-nums" style={{ color: theme.mutedTextColor }}>
                대표자: {siteInfo.representative} · 전화: {siteInfo.phone} · 주소: {siteInfo.address}
              </p>
            </div>

            <div className="flex flex-wrap items-start gap-8 text-sm">
              <div className="space-y-2">
                <p className="font-semibold">바로가기</p>
                <div className="flex flex-col gap-1.5" style={{ color: theme.mutedTextColor }}>
                  <a href="#about" className="hover:underline">센터소개</a>
                  <a href="#services" className="hover:underline">주요서비스</a>
                  <a href="#equipment" className="hover:underline">복지용구</a>
                  <a href="#posts" className="hover:underline">센터소식</a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold">관리 및 공유</p>
                <div className="flex flex-col gap-1.5" style={{ color: theme.mutedTextColor }}>
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="text-left font-medium hover:underline cursor-pointer"
                    style={{ color: theme.accentColor }}
                  >
                    {isAdminLoggedIn ? '관리자 대시보드 열기' : '관리자 대시보드 로그인'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="text-left hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{copiedLink ? '홈페이지 주소 복사됨' : '홈페이지 링크 복사'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
            style={{ color: theme.mutedTextColor }}
          >
            <p>© {new Date().getFullYear()} {siteInfo.centerName}. All rights reserved.</p>
            <p>{siteInfo.certificationText}</p>
          </div>
        </div>
      </footer>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-modal-title"
          onClick={() => setActivePost(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto border shadow-xl"
            style={{
              backgroundColor: theme.cardColor,
              borderColor: theme.borderColor,
              borderRadius: radiusPx,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b" style={{ backgroundColor: theme.cardColor, borderColor: theme.borderColor }}>
              <div className="flex items-center gap-2 text-xs font-medium tabular-nums" style={{ color: theme.mutedTextColor }}>
                <span style={{ color: theme.accentColor }} className="font-semibold">
                  {activePost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activePost.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{activePost.author}</span>
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="p-1.5 rounded-lg hover:bg-black/5 cursor-pointer"
                aria-label="게시글 닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <h2
                id="post-modal-title"
                className="text-2xl sm:text-3xl font-semibold leading-snug"
                style={{ fontFamily: `'${theme.headingFont}', serif` }}
              >
                {activePost.title}
              </h2>

              <div
                className="aspect-[16/9] overflow-hidden border"
                style={{ borderColor: theme.borderColor, borderRadius: innerRadiusPx }}
              >
                <ResilientImage
                  src={activePost.imageUrl}
                  alt={activePost.title}
                  className="w-full h-full object-cover"
                  accentColor={theme.accentColor}
                  surfaceColor={theme.surfaceColor}
                  fallbackTitle={activePost.title}
                />
              </div>

              <div className="whitespace-pre-line text-base leading-relaxed" style={{ color: theme.textColor }}>
                {activePost.content}
              </div>

              <div
                className="pt-5 border-t flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: theme.borderColor }}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hover:bg-black/[0.03] cursor-pointer"
                    style={{ borderColor: theme.borderColor, borderRadius: innerRadiusPx }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedLink ? '주소 복사 완료' : '링크 공유'}</span>
                  </button>
                  {social.naverBlogUrl && (
                    <a
                      href={social.naverBlogUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border hover:bg-black/[0.03]"
                      style={{ borderColor: theme.borderColor, borderRadius: innerRadiusPx }}
                    >
                      <span>네이버 블로그</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <a
                  href="#consultation"
                  onClick={() => setActivePost(null)}
                  className="px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: theme.accentColor, borderRadius: innerRadiusPx }}
                >
                  관련 상담 신청하기
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
