import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Eye,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  PenSquare,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { THEME_PRESETS } from '../data/defaultSiteData';
import type {
  AdminStatusResponse,
  AuthSession,
  EquipmentItem,
  InquiryItem,
  PostCategory,
  PostItem,
  ProgramScheduleItem,
  SiteData,
} from '../types/cms';
import { AdminImagePicker } from './AdminImagePicker';
import { ResilientImage } from './ResilientImage';

interface AdminDashboardProps {
  siteData: SiteData;
  session: AuthSession;
  adminStatus: AdminStatusResponse;
  onSiteDataChange: (nextData: SiteData) => void;
  onSaveSiteData: (nextData: SiteData) => Promise<void>;
  onResetSiteData: () => Promise<void>;
  onExitToPublic: () => void;
  onLogout: () => void;
  onSessionUpdated: (nextSession: AuthSession) => void;
}

type AdminTab = 'overview' | 'posts' | 'content' | 'design' | 'seo' | 'inquiries' | 'settings';
type ContentSubTab = 'basic' | 'hero-about' | 'services' | 'schedule-equip';

const TAB_LABELS: Record<AdminTab, string> = {
  overview: '대시보드 요약',
  posts: '게시글 작성 · 관리',
  content: '콘텐츠 자유 편집',
  design: '테마 · 색상 · 폰트',
  seo: 'SEO 도구 · 소셜 연동',
  inquiries: '상담 문의 관리',
  settings: '계정 및 초기화',
};

const HEADING_FONT_OPTIONS = [
  { value: 'Noto Serif KR', label: 'Noto Serif KR (고급 명조)' },
  { value: 'Gowun Batang', label: '고운 바탕 (따뜻한 세리프)' },
  { value: 'Hahmlet', label: '함렛 (단단한 모던 명조)' },
  { value: 'Noto Sans KR', label: 'Noto Sans KR (깔끔한 고딕)' },
];

const BODY_FONT_OPTIONS = [
  { value: 'Noto Sans KR', label: 'Noto Sans KR (표준 고딕)' },
  { value: 'IBM Plex Sans KR', label: 'IBM Plex Sans KR (정돈된 본문)' },
  { value: 'Gowun Dodum', label: '고운 돋움 (부드러운 고딕)' },
];

export function AdminDashboard({
  siteData,
  session,
  adminStatus,
  onSiteDataChange,
  onSaveSiteData,
  onResetSiteData,
  onExitToPublic,
  onLogout,
  onSessionUpdated,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [contentSubTab, setContentSubTab] = useState<ContentSubTab>('basic');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [draft, setDraft] = useState<SiteData>(siteData);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [saveError, setSaveError] = useState('');

  // Posts CMS state
  const [postFilter, setPostFilter] = useState<'전체' | PostCategory>('전체');
  const [postSearch, setPostSearch] = useState('');
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [postBusy, setPostBusy] = useState(false);

  // Inquiries state
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'전체' | '대기중' | '상담완료'>('전체');

  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newEmail, setNewEmail] = useState(session.email);
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    setDraft(siteData);
  }, [siteData]);

  const fetchInquiries = async () => {
    setInquiriesLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.ok) {
        const list = (await res.json()) as InquiryItem[];
        setInquiries(list);
      }
    } finally {
      setInquiriesLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, [session.token]);

  const handleSaveAll = async (nextDraft: SiteData = draft) => {
    setSaving(true);
    setSaveError('');
    setSaveNotice('');
    try {
      await onSaveSiteData(nextDraft);
      setSaveNotice('모든 변경사항이 저장되어 홈페이지에 즉시 반영되었습니다.');
      setTimeout(() => setSaveNotice(''), 3500);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : '저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // Live theme preview propagation
  const updateDraft = (updater: (prev: SiteData) => SiteData) => {
    setDraft((prev) => {
      const next = updater(prev);
      onSiteDataChange(next);
      return next;
    });
  };

  // Post CRUD handlers
  const openCreatePost = () => {
    setIsNewPost(true);
    setEditingPost({
      id: '',
      title: '',
      category: '공지사항',
      summary: '',
      content: '',
      imageUrl: '/src/assets/images/hero_care_sanctuary_1796103158139.jpg',
      author: `${draft.siteInfo.representative} 대표`,
      publishedAt: new Date().toISOString().slice(0, 10),
      featured: false,
      status: 'published',
    });
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    setPostBusy(true);
    setSaveError('');
    try {
      const url = isNewPost ? '/api/posts' : `/api/posts/${editingPost.id}`;
      const method = isNewPost ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(editingPost),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || '게시글 저장에 실패했습니다.');
        return;
      }

      updateDraft((prev) => ({
        ...prev,
        posts: isNewPost
          ? [data as PostItem, ...prev.posts]
          : prev.posts.map((p) => (p.id === data.id ? (data as PostItem) : p)),
      }));
      setEditingPost(null);
      setSaveNotice(isNewPost ? '새 게시글이 등록되었습니다.' : '게시글이 수정되었습니다.');
      setTimeout(() => setSaveNotice(''), 3000);
    } finally {
      setPostBusy(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    setPostBusy(true);
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.ok) {
        updateDraft((prev) => ({
          ...prev,
          posts: prev.posts.filter((p) => p.id !== postId),
        }));
        setSaveNotice('게시글이 삭제되었습니다.');
        setTimeout(() => setSaveNotice(''), 3000);
      }
    } finally {
      setPostBusy(false);
    }
  };

  // Inquiry handlers
  const handleUpdateInquiry = async (
    id: string,
    status: '대기중' | '상담완료',
    adminNote: string
  ) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ status, adminNote }),
    });
    if (res.ok) {
      const updated = (await res.json()) as InquiryItem;
      setInquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (res.ok) {
      setInquiries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({
        currentPassword: currentPw,
        newEmail: newEmail.trim(),
        newPassword: newPw,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setPwErr(data.error || '계정 정보 변경에 실패했습니다.');
      return;
    }
    onSessionUpdated({ token: data.token, email: data.email, expiresAt: data.expiresAt });
    setCurrentPw('');
    setNewPw('');
    setPwMsg('관리자 계정 정보가 안전하게 변경되었습니다.');
  };

  const filteredPosts = useMemo(() => {
    const q = postSearch.trim().toLowerCase();
    return draft.posts.filter((p) => {
      const catOk = postFilter === '전체' || p.category === postFilter;
      const searchOk = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [draft.posts, postFilter, postSearch]);

  const filteredInquiries = useMemo(() => {
    if (inquiryStatusFilter === '전체') return inquiries;
    return inquiries.filter((i) => i.status === inquiryStatusFilter);
  }, [inquiries, inquiryStatusFilter]);

  const pendingInquiryCount = inquiries.filter((i) => i.status === '대기중').length;

  const seoChecks = [
    {
      label: '페이지 제목 길이 (30~60자 권장)',
      ok: draft.seo.metaTitle.length >= 20 && draft.seo.metaTitle.length <= 65,
      detail: `현재 ${draft.seo.metaTitle.length}자`,
    },
    {
      label: '메타 설명 길이 (70~160자 권장)',
      ok: draft.seo.metaDescription.length >= 60 && draft.seo.metaDescription.length <= 165,
      detail: `현재 ${draft.seo.metaDescription.length}자`,
    },
    {
      label: '핵심 키워드 설정',
      ok: draft.seo.keywords.trim().length > 5,
      detail: draft.seo.keywords.split(',').filter(Boolean).length + '개 키워드',
    },
    {
      label: '소셜 공유(OG) 이미지 등록',
      ok: Boolean(draft.seo.ogImage),
      detail: draft.seo.ogImage ? '설정됨' : '미설정',
    },
  ];

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: '대시보드 요약', icon: LayoutDashboard },
    { id: 'posts', label: '게시글 작성 · 관리', icon: PenSquare },
    { id: 'content', label: '콘텐츠 자유 편집', icon: FileText },
    { id: 'design', label: '테마 · 색상 · 폰트', icon: Palette },
    { id: 'seo', label: 'SEO 도구 · 소셜 연동', icon: Globe },
    { id: 'inquiries', label: '상담 문의 관리', icon: MessageSquare },
    { id: 'settings', label: '계정 및 초기화', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F2] text-neutral-900 flex flex-col lg:flex-row font-sans">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-neutral-200 z-30">
        <div className="h-16 px-6 flex items-center border-b border-neutral-200">
          <span className="text-base font-bold tracking-tight truncate">
            {draft.siteInfo.centerName}
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="관리자 메뉴">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-50 text-orange-700'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'inquiries' && pendingInquiryCount > 0 && (
                  <span className="text-xs font-semibold tabular-nums text-orange-700">
                    {pendingInquiryCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-200 space-y-2">
          <p className="text-xs text-neutral-500 truncate px-1">{session.email}</p>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:bg-neutral-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>로그아웃</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-neutral-200 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-200">
              <span className="font-bold text-sm truncate">{draft.siteInfo.centerName} CMS</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-neutral-100"
                aria-label="사이드바 닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 text-sm font-medium rounded-lg ${
                      active ? 'bg-orange-50 text-orange-700' : 'text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'inquiries' && pendingInquiryCount > 0 && (
                      <span className="text-xs font-semibold tabular-nums text-orange-700">
                        {pendingInquiryCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium border border-neutral-200 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>로그아웃</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-neutral-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-neutral-200"
              aria-label="메뉴 열기"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-neutral-400 hidden sm:inline">관리자 콘솔</span>
              <span className="text-neutral-300 hidden sm:inline">/</span>
              <span className="font-semibold text-neutral-900 truncate">
                {TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onExitToPublic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border border-neutral-300 rounded-lg bg-white hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>홈페이지 보기</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveAll()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg transition-opacity disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: draft.theme.accentColor }}
            >
              <Save className="w-4 h-4" />
              <span>{saving ? '저장 중...' : '전체 저장'}</span>
            </button>
          </div>
        </header>

        {/* Status Banners */}
        {(saveNotice || saveError) && (
          <div className="px-4 sm:px-8 pt-4">
            {saveNotice && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{saveNotice}</span>
              </div>
            )}
            {saveError && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg">
                {saveError}
              </div>
            )}
          </div>
        )}

        {/* Active Tab Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-neutral-500">전체 게시글</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">{draft.posts.length}건</p>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    게시됨 {draft.posts.filter((p) => p.status === 'published').length}건
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-neutral-500">대기중 상담 문의</p>
                  <p className="text-2xl font-bold tabular-nums mt-1 text-orange-600">
                    {pendingInquiryCount}건
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    누적 문의 {inquiries.length}건
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-neutral-500">등록 복지용구</p>
                  <p className="text-2xl font-bold tabular-nums mt-1">{draft.equipments.length}종</p>
                  <p className="text-xs text-neutral-500 mt-1">급여 구매·대여 카탈로그</p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-5">
                  <p className="text-xs font-medium text-neutral-500">적용 중인 디자인</p>
                  <p className="text-base font-bold mt-2 truncate">{draft.theme.headingFont}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-xs text-neutral-500">
                    <span
                      className="w-3.5 h-3.5 rounded border border-neutral-300 inline-block"
                      style={{ backgroundColor: draft.theme.backgroundColor }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded border border-neutral-300 inline-block"
                      style={{ backgroundColor: draft.theme.accentColor }}
                    />
                    <span>크림 & 포인트 커스텀</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-xl p-6">
                <h2 className="text-base font-bold mb-4">자주 사용하는 관리 작업</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('posts');
                      openCreatePost();
                    }}
                    className="p-4 text-left border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold">새 게시글 작성</p>
                    <p className="text-xs text-neutral-500 mt-1">공지사항, 프로그램 소식, 건강정보 등록</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('design')}
                    className="p-4 text-left border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold">테마 · 색상 · 폰트 변경</p>
                    <p className="text-xs text-neutral-500 mt-1">배경색, 주황 포인트, 서체 실시간 커스텀</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('seo')}
                    className="p-4 text-left border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
                  >
                    <p className="text-sm font-semibold">SEO & 소셜 채널 설정</p>
                    <p className="text-xs text-neutral-500 mt-1">검색 스니펫 미리보기 및 SNS 링크 연동</p>
                  </button>
                </div>
              </div>

              <div className="bg-white border border-neutral-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold">최근 접수된 상담 문의</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inquiries')}
                    className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
                  >
                    전체 보기
                  </button>
                </div>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-4">접수된 상담 문의가 없습니다.</p>
                ) : (
                  <div className="divide-y divide-neutral-200">
                    {inquiries.slice(0, 4).map((inq) => (
                      <div key={inq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold">
                            <span>{inq.name}</span>
                            <span className="text-neutral-400">·</span>
                            <span className="tabular-nums text-neutral-600">{inq.phone}</span>
                            <span className="text-neutral-400">·</span>
                            <span className="text-xs text-orange-700">{inq.serviceType}</span>
                          </div>
                          <p className="text-xs text-neutral-500 mt-0.5 line-clamp-1">{inq.message}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            inq.status === '대기중' ? 'text-orange-700' : 'text-emerald-700'
                          }`}
                        >
                          {inq.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. POSTS CMS TAB */}
          {activeTab === 'posts' && (
            <div className="space-y-6">
              {editingPost ? (
                <form
                  onSubmit={handleSavePost}
                  className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                    <h2 className="text-lg font-bold">
                      {isNewPost ? '새 게시글 작성' : '게시글 수정'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded-md hover:bg-neutral-50 cursor-pointer"
                    >
                      목록으로
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1.5">제목</label>
                      <input
                        type="text"
                        required
                        value={editingPost.title}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, title: e.target.value })
                        }
                        placeholder="게시글 제목을 입력하세요"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">카테고리</label>
                      <select
                        value={editingPost.category}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            category: e.target.value as PostCategory,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        <option value="공지사항">공지사항</option>
                        <option value="프로그램 소식">프로그램 소식</option>
                        <option value="건강정보">건강정보</option>
                        <option value="복지용구 안내">복지용구 안내</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">발행 상태</label>
                      <select
                        value={editingPost.status}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            status: e.target.value as 'published' | 'draft',
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        <option value="published">게시됨 (홈페이지 공개)</option>
                        <option value="draft">임시저장 (비공개)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">작성자</label>
                      <input
                        type="text"
                        value={editingPost.author}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, author: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">게시일</label>
                      <input
                        type="date"
                        value={editingPost.publishedAt}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, publishedAt: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">요약 문구 (목록 노출)</label>
                    <input
                      type="text"
                      value={editingPost.summary}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, summary: e.target.value })
                      }
                      placeholder="목록 카드에 표시될 한두 줄 요약을 입력하세요"
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg"
                    />
                  </div>

                  <AdminImagePicker
                    label="대표 이미지"
                    value={editingPost.imageUrl}
                    onChange={(url) => setEditingPost({ ...editingPost, imageUrl: url })}
                    token={session.token}
                    theme={draft.theme}
                  />

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">본문 내용</label>
                    <textarea
                      rows={8}
                      required
                      value={editingPost.content}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, content: e.target.value })
                      }
                      placeholder="어르신 및 보호자분들께 전할 소식이나 안내 내용을 입력하세요."
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="px-4 py-2 text-sm font-medium border border-neutral-300 rounded-lg cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={postBusy}
                      className="px-5 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: draft.theme.accentColor }}
                    >
                      {postBusy ? '저장 중...' : isNewPost ? '게시글 등록하기' : '수정 완료'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {(['전체', '공지사항', '프로그램 소식', '건강정보', '복지용구 안내'] as const).map(
                        (cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setPostFilter(cat)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                              postFilter === cat
                                ? 'bg-neutral-900 text-white border-neutral-900'
                                : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                            }`}
                          >
                            {cat}
                          </button>
                        )
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={postSearch}
                          onChange={(e) => setPostSearch(e.target.value)}
                          placeholder="제목 검색..."
                          className="pl-8 pr-3 py-1.5 text-xs border border-neutral-300 rounded-lg w-44"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={openCreatePost}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                        style={{ backgroundColor: draft.theme.accentColor }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>새 글 쓰기</span>
                      </button>
                    </div>
                  </div>

                  {filteredPosts.length === 0 ? (
                    <div className="py-12 text-center border border-dashed border-neutral-300 rounded-lg">
                      <p className="text-sm font-medium text-neutral-600 mb-3">
                        조건에 해당하는 게시글이 없습니다.
                      </p>
                      <button
                        type="button"
                        onClick={openCreatePost}
                        className="px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer"
                        style={{ backgroundColor: draft.theme.accentColor }}
                      >
                        첫 게시글 작성하기
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
                      {filteredPosts.map((post) => (
                        <div
                          key={post.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="w-20 h-14 rounded overflow-hidden border border-neutral-200 shrink-0 bg-neutral-100">
                              <ResilientImage src={post.imageUrl} alt={post.title} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 tabular-nums">
                                <span className="font-semibold text-orange-700">{post.category}</span>
                                <span>·</span>
                                <span>{post.publishedAt}</span>
                                <span>·</span>
                                <span>{post.author}</span>
                                <span>·</span>
                                <span className={post.status === 'published' ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                                  {post.status === 'published' ? '게시됨' : '임시저장'}
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-neutral-900 truncate mt-1">
                                {post.title}
                              </p>
                              <p className="text-xs text-neutral-500 truncate mt-0.5">{post.summary}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewPost(false);
                                setEditingPost(post);
                              }}
                              className="px-3 py-1.5 text-xs font-medium border border-neutral-300 rounded-md hover:bg-white cursor-pointer"
                            >
                              수정
                            </button>
                            <button
                              type="button"
                              disabled={postBusy}
                              onClick={() => handleDeletePost(post.id)}
                              className="p-1.5 text-red-600 border border-red-200 rounded-md hover:bg-red-50 cursor-pointer"
                              aria-label="게시글 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. CONTENT EDITOR TAB */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2 bg-white p-1.5 border border-neutral-200 rounded-xl w-fit">
                {[
                  { id: 'basic', label: '기본 정보 · 연락처' },
                  { id: 'hero-about', label: '히어로 · 대표자 인사말' },
                  { id: 'services', label: '3대 핵심 서비스' },
                  { id: 'schedule-equip', label: '일과 · 복지용구' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setContentSubTab(sub.id as ContentSubTab)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg cursor-pointer ${
                      contentSubTab === sub.id
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {contentSubTab === 'basic' && (
                <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-bold pb-3 border-b border-neutral-200">
                    센터 기본 정보 및 연락처
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">웹사이트(센터) 이름</label>
                      <input
                        type="text"
                        value={draft.siteInfo.centerName}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, centerName: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">대표자 이름</label>
                      <input
                        type="text"
                        value={draft.siteInfo.representative}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, representative: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">대표 전화번호</label>
                      <input
                        type="text"
                        value={draft.siteInfo.phone}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, phone: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">주소</label>
                      <input
                        type="text"
                        value={draft.siteInfo.address}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, address: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1.5">운영 시간 안내</label>
                      <input
                        type="text"
                        value={draft.siteInfo.operatingHours}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, operatingHours: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1.5">기관 지정 문구</label>
                      <input
                        type="text"
                        value={draft.siteInfo.certificationText}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, certificationText: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold mb-1.5">푸터 소개 문구</label>
                      <input
                        type="text"
                        value={draft.siteInfo.footerNotice}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            siteInfo: { ...prev.siteInfo, footerNotice: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}

              {contentSubTab === 'hero-about' && (
                <div className="space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold pb-3 border-b border-neutral-200">
                      메인 히어로 배너 편집
                    </h2>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">상단 안내 문구</label>
                      <input
                        type="text"
                        value={draft.hero.kicker}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, kicker: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">메인 헤드라인</label>
                      <input
                        type="text"
                        value={draft.hero.headline}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, headline: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">보조 설명글</label>
                      <textarea
                        rows={3}
                        value={draft.hero.subheadline}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, subheadline: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5">기본 버튼 텍스트</label>
                        <input
                          type="text"
                          value={draft.hero.primaryCtaLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, primaryCtaLabel: e.target.value },
                            }))
                          }
                          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5">보조 버튼 텍스트</label>
                        <input
                          type="text"
                          value={draft.hero.secondaryCtaLabel}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, secondaryCtaLabel: e.target.value },
                            }))
                          }
                          className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <AdminImagePicker
                      label="히어로 메인 이미지"
                      value={draft.hero.heroImageUrl}
                      onChange={(url) =>
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, heroImageUrl: url },
                        }))
                      }
                      token={session.token}
                      theme={draft.theme}
                    />

                    <div className="pt-2">
                      <label className="block text-xs font-semibold mb-2">하단 4대 핵심 지표</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {draft.hero.metrics.map((m, idx) => (
                          <div key={m.id} className="p-3 border border-neutral-200 rounded-lg space-y-2">
                            <input
                              type="text"
                              value={m.value}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  hero: {
                                    ...prev.hero,
                                    metrics: prev.hero.metrics.map((item, i) =>
                                      i === idx ? { ...item, value: e.target.value } : item
                                    ),
                                  },
                                }))
                              }
                              className="w-full px-2.5 py-1.5 text-sm font-semibold border border-neutral-300 rounded"
                            />
                            <input
                              type="text"
                              value={m.label}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  hero: {
                                    ...prev.hero,
                                    metrics: prev.hero.metrics.map((item, i) =>
                                      i === idx ? { ...item, label: e.target.value } : item
                                    ),
                                  },
                                }))
                              }
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 rounded"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold pb-3 border-b border-neutral-200">
                      대표자 인사말 및 센터 철학
                    </h2>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">섹션 제목</label>
                      <input
                        type="text"
                        value={draft.about.headline}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            about: { ...prev.about, headline: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">인사말 본문</label>
                      <textarea
                        rows={4}
                        value={draft.about.message}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            about: { ...prev.about, message: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">강조 인용구</label>
                      <input
                        type="text"
                        value={draft.about.quote}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            about: { ...prev.about, quote: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}

              {contentSubTab === 'services' && (
                <div className="space-y-5">
                  {draft.services.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
                    >
                      <h3 className="text-base font-bold pb-2 border-b border-neutral-200">
                        {svc.number}. {svc.title}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">서비스명</label>
                          <input
                            type="text"
                            value={svc.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                services: prev.services.map((s, i) =>
                                  i === idx ? { ...s, title: e.target.value } : s
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5">대상 안내 문구</label>
                          <input
                            type="text"
                            value={svc.badgeText}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                services: prev.services.map((s, i) =>
                                  i === idx ? { ...s, badgeText: e.target.value } : s
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold mb-1.5">부제목</label>
                          <input
                            type="text"
                            value={svc.subtitle}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                services: prev.services.map((s, i) =>
                                  i === idx ? { ...s, subtitle: e.target.value } : s
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold mb-1.5">상세 설명</label>
                          <textarea
                            rows={3}
                            value={svc.description}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                services: prev.services.map((s, i) =>
                                  i === idx ? { ...s, description: e.target.value } : s
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold mb-1.5">
                            주요 특징 (줄바꿈으로 구분)
                          </label>
                          <textarea
                            rows={4}
                            value={svc.highlights.join('\n')}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                services: prev.services.map((s, i) =>
                                  i === idx
                                    ? {
                                        ...s,
                                        highlights: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                                      }
                                    : s
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                          />
                        </div>
                      </div>

                      <AdminImagePicker
                        label={`${svc.title} 이미지`}
                        value={svc.imageUrl}
                        onChange={(url) =>
                          updateDraft((prev) => ({
                            ...prev,
                            services: prev.services.map((s, i) =>
                              i === idx ? { ...s, imageUrl: url } : s
                            ),
                          }))
                        }
                        token={session.token}
                        theme={draft.theme}
                      />
                    </div>
                  ))}
                </div>
              )}

              {contentSubTab === 'schedule-equip' && (
                <div className="space-y-6">
                  {/* Daily Schedule Editor */}
                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                      <h2 className="text-base font-bold">하루 일과표 편집</h2>
                      <button
                        type="button"
                        onClick={() => {
                          const newItem: ProgramScheduleItem = {
                            id: `pr-${Date.now()}`,
                            time: '16:30 – 17:30',
                            title: '새 일과 항목',
                            description: '일과 설명을 입력하세요.',
                          };
                          updateDraft((prev) => ({
                            ...prev,
                            programs: [...prev.programs, newItem],
                          }));
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
                        style={{ backgroundColor: draft.theme.accentColor }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>일과 추가</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {draft.programs.map((pr, idx) => (
                        <div
                          key={pr.id}
                          className="p-4 border border-neutral-200 rounded-lg grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
                        >
                          <input
                            type="text"
                            value={pr.time}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                programs: prev.programs.map((p, i) =>
                                  i === idx ? { ...p, time: e.target.value } : p
                                ),
                              }))
                            }
                            className="md:col-span-3 px-2.5 py-2 text-xs font-semibold border border-neutral-300 rounded tabular-nums"
                          />
                          <input
                            type="text"
                            value={pr.title}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                programs: prev.programs.map((p, i) =>
                                  i === idx ? { ...p, title: e.target.value } : p
                                ),
                              }))
                            }
                            className="md:col-span-4 px-2.5 py-2 text-sm font-medium border border-neutral-300 rounded"
                          />
                          <input
                            type="text"
                            value={pr.description}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                programs: prev.programs.map((p, i) =>
                                  i === idx ? { ...p, description: e.target.value } : p
                                ),
                              }))
                            }
                            className="md:col-span-4 px-2.5 py-2 text-xs border border-neutral-300 rounded"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((prev) => ({
                                ...prev,
                                programs: prev.programs.filter((_, i) => i !== idx),
                              }))
                            }
                            className="md:col-span-1 p-2 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                            aria-label="일과 삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Equipment Editor */}
                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                      <h2 className="text-base font-bold">복지용구 품목 편집</h2>
                      <button
                        type="button"
                        onClick={() => {
                          const newEq: EquipmentItem = {
                            id: `eq-${Date.now()}`,
                            name: '신규 복지용구 품목',
                            benefitType: '구매·대여',
                            copayGuide: '본인부담 15% 적용',
                            description: '품목에 대한 설명을 입력하세요.',
                            specs: '주요 규격 및 안내 사항',
                          };
                          updateDraft((prev) => ({
                            ...prev,
                            equipments: [newEq, ...prev.equipments],
                          }));
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white rounded-md cursor-pointer"
                        style={{ backgroundColor: draft.theme.accentColor }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>품목 추가</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {draft.equipments.map((eq, idx) => (
                        <div
                          key={eq.id}
                          className="p-4 border border-neutral-200 rounded-lg space-y-3"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <input
                              type="text"
                              value={eq.name}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.map((item, i) =>
                                    i === idx ? { ...item, name: e.target.value } : item
                                  ),
                                }))
                              }
                              className="sm:col-span-5 px-3 py-2 text-sm font-semibold border border-neutral-300 rounded"
                            />
                            <select
                              value={eq.benefitType}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          benefitType: e.target.value as '구매' | '대여' | '구매·대여',
                                        }
                                      : item
                                  ),
                                }))
                              }
                              className="sm:col-span-2 px-2.5 py-2 text-xs border border-neutral-300 rounded bg-white"
                            >
                              <option value="대여">대여</option>
                              <option value="구매">구매</option>
                              <option value="구매·대여">구매·대여</option>
                            </select>
                            <input
                              type="text"
                              value={eq.copayGuide}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.map((item, i) =>
                                    i === idx ? { ...item, copayGuide: e.target.value } : item
                                  ),
                                }))
                              }
                              className="sm:col-span-4 px-3 py-2 text-xs border border-neutral-300 rounded"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.filter((_, i) => i !== idx),
                                }))
                              }
                              className="sm:col-span-1 p-2 text-red-600 hover:bg-red-50 rounded justify-self-end cursor-pointer"
                              aria-label="복지용구 삭제"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={eq.description}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.map((item, i) =>
                                    i === idx ? { ...item, description: e.target.value } : item
                                  ),
                                }))
                              }
                              placeholder="품목 설명"
                              className="px-3 py-2 text-xs border border-neutral-300 rounded"
                            />
                            <input
                              type="text"
                              value={eq.specs}
                              onChange={(e) =>
                                updateDraft((prev) => ({
                                  ...prev,
                                  equipments: prev.equipments.map((item, i) =>
                                    i === idx ? { ...item, specs: e.target.value } : item
                                  ),
                                }))
                              }
                              placeholder="세부 규격"
                              className="px-3 py-2 text-xs border border-neutral-300 rounded"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. DESIGN / THEME / COLOR / FONT CUSTOMIZER TAB */}
          {activeTab === 'design' && (
            <div className="space-y-6">
              {/* Theme Presets */}
              <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold">원클릭 디자인 프리셋</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {THEME_PRESETS.map((preset) => {
                    const active = draft.theme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            theme: { ...preset.theme },
                          }))
                        }
                        className={`p-4 text-left border rounded-xl transition-all cursor-pointer ${
                          active ? 'border-orange-600 ring-2 ring-orange-600/20' : 'border-neutral-200 hover:bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span
                            className="w-5 h-5 rounded border border-neutral-300"
                            style={{ backgroundColor: preset.theme.backgroundColor }}
                          />
                          <span
                            className="w-5 h-5 rounded border border-neutral-300"
                            style={{ backgroundColor: preset.theme.accentColor }}
                          />
                          <span className="text-sm font-bold">{preset.name}</span>
                        </div>
                        <p className="text-xs text-neutral-500">{preset.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Colors & Live Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
                  <h2 className="text-base font-bold pb-3 border-b border-neutral-200">
                    세부 색상 커스터마이징
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(
                      [
                        { key: 'backgroundColor', label: '전체 배경색 (기본 크림)' },
                        { key: 'surfaceColor', label: '섹션 보조 배경색' },
                        { key: 'cardColor', label: '카드 배경색' },
                        { key: 'accentColor', label: '포인트 컬러 (기본 주황)' },
                        { key: 'textColor', label: '기본 글자색' },
                        { key: 'mutedTextColor', label: '보조 설명 글자색' },
                        { key: 'borderColor', label: '구분선·테두리 색' },
                      ] as const
                    ).map((field) => (
                      <div key={field.key} className="space-y-1.5">
                        <label className="block text-xs font-semibold text-neutral-700">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={draft.theme[field.key]}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                theme: {
                                  ...prev.theme,
                                  presetId: 'custom',
                                  [field.key]: e.target.value,
                                },
                              }))
                            }
                            className="w-10 h-9 p-0.5 border border-neutral-300 rounded cursor-pointer bg-white"
                          />
                          <input
                            type="text"
                            value={draft.theme[field.key]}
                            onChange={(e) =>
                              updateDraft((prev) => ({
                                ...prev,
                                theme: {
                                  ...prev.theme,
                                  presetId: 'custom',
                                  [field.key]: e.target.value,
                                },
                              }))
                            }
                            className="flex-1 px-3 py-2 text-xs font-mono border border-neutral-300 rounded-md"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">제목 서체 (Heading Font)</label>
                      <select
                        value={draft.theme.headingFont}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, headingFont: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        {HEADING_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">본문 서체 (Body Font)</label>
                      <select
                        value={draft.theme.bodyFont}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            theme: { ...prev.theme, bodyFont: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        {BODY_FONT_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-2">모서리 라운드 스타일</label>
                    <div className="flex gap-2">
                      {(
                        [
                          { value: 'sharp', label: '각진 모서리 (4px)' },
                          { value: 'balanced', label: '균형 잡힌 모서리 (10px)' },
                          { value: 'soft', label: '부드러운 모서리 (16px)' },
                        ] as const
                      ).map((r) => (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() =>
                            updateDraft((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, radiusScale: r.value },
                            }))
                          }
                          className={`px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                            draft.theme.radiusScale === r.value
                              ? 'bg-neutral-900 text-white border-neutral-900'
                              : 'bg-white text-neutral-700 border-neutral-200'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Theme Preview & Section Visibility */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold">실시간 스타일 미리보기</h2>
                    <div
                      className="p-6 border transition-all"
                      style={{
                        backgroundColor: draft.theme.backgroundColor,
                        borderColor: draft.theme.borderColor,
                        color: draft.theme.textColor,
                        borderRadius:
                          draft.theme.radiusScale === 'sharp'
                            ? '4px'
                            : draft.theme.radiusScale === 'soft'
                              ? '16px'
                              : '10px',
                      }}
                    >
                      <p
                        className="text-xs font-semibold mb-2"
                        style={{ color: draft.theme.accentColor }}
                      >
                        {draft.siteInfo.centerName}
                      </p>
                      <h3
                        className="text-xl font-bold mb-2 leading-snug"
                        style={{ fontFamily: `'${draft.theme.headingFont}', serif` }}
                      >
                        {draft.hero.headline}
                      </h3>
                      <p
                        className="text-xs leading-relaxed mb-4"
                        style={{
                          color: draft.theme.mutedTextColor,
                          fontFamily: `'${draft.theme.bodyFont}', sans-serif`,
                        }}
                      >
                        {draft.siteInfo.tagline}
                      </p>
                      <span
                        className="inline-block px-4 py-2 text-xs font-semibold text-white"
                        style={{
                          backgroundColor: draft.theme.accentColor,
                          borderRadius: draft.theme.radiusScale === 'sharp' ? '2px' : '6px',
                        }}
                      >
                        {draft.hero.primaryCtaLabel}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-3">
                    <h2 className="text-base font-bold pb-2 border-b border-neutral-200">
                      섹션 노출 제어
                    </h2>
                    {(
                      [
                        { key: 'about', label: '센터 철학 · 대표자 인사말' },
                        { key: 'services', label: '3대 핵심 서비스 안내' },
                        { key: 'programs', label: '주야간보호 하루 일과표' },
                        { key: 'equipment', label: '복지용구 급여 카탈로그' },
                        { key: 'posts', label: '센터 소식 · 공지사항' },
                        { key: 'consultation', label: '오시는 길 · 온라인 상담 폼' },
                      ] as const
                    ).map((sec) => (
                      <label
                        key={sec.key}
                        className="flex items-center justify-between py-1.5 text-sm cursor-pointer"
                      >
                        <span>{sec.label}</span>
                        <input
                          type="checkbox"
                          checked={draft.visibility[sec.key]}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              visibility: {
                                ...prev.visibility,
                                [sec.key]: e.target.checked,
                              },
                            }))
                          }
                          className="w-4 h-4 accent-orange-600"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 5. SEO & SOCIAL TAB */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              {/* Live Search Engine Snippet Preview */}
              <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold">검색엔진(Google / Naver) 노출 미리보기</h2>
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-lg max-w-2xl space-y-1">
                  <p className="text-xs text-neutral-600 truncate">
                    {draft.seo.canonicalUrl || window.location.origin}
                  </p>
                  <p className="text-lg font-medium text-[#1a0dab] hover:underline leading-snug">
                    {draft.seo.metaTitle}
                  </p>
                  <p className="text-xs text-neutral-700 leading-relaxed">
                    {draft.seo.metaDescription}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  {seoChecks.map((check) => (
                    <div
                      key={check.label}
                      className="p-3 border border-neutral-200 rounded-lg text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className={check.ok ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                          {check.ok ? '양호' : '보완 권장'}
                        </span>
                        <span className="text-neutral-500 tabular-nums">{check.detail}</span>
                      </div>
                      <p className="text-neutral-700">{check.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-bold pb-2 border-b border-neutral-200">
                    SEO 메타데이터 및 구조화 데이터
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">페이지 제목 (Title Tag)</label>
                    <input
                      type="text"
                      value={draft.seo.metaTitle}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaTitle: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">메타 설명 (Meta Description)</label>
                    <textarea
                      rows={3}
                      value={draft.seo.metaDescription}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, metaDescription: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">검색 키워드 (쉼표 구분)</label>
                    <input
                      type="text"
                      value={draft.seo.keywords}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          seo: { ...prev.seo, keywords: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Schema.org 유형</label>
                      <select
                        value={draft.seo.organizationType}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            seo: {
                              ...prev.seo,
                              organizationType: e.target.value as 'LocalBusiness' | 'MedicalOrganization',
                            },
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
                      >
                        <option value="LocalBusiness">LocalBusiness (지역 복지기관)</option>
                        <option value="MedicalOrganization">MedicalOrganization (의료·요양기관)</option>
                      </select>
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.seo.robotsIndex}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              seo: { ...prev.seo, robotsIndex: e.target.checked },
                            }))
                          }
                          className="w-4 h-4 accent-orange-600"
                        />
                        <span>검색엔진 색인(Index) 허용</span>
                      </label>
                    </div>
                  </div>
                  <AdminImagePicker
                    label="공유 썸네일 (OG Image)"
                    value={draft.seo.ogImage}
                    onChange={(url) =>
                      updateDraft((prev) => ({
                        ...prev,
                        seo: { ...prev.seo, ogImage: url },
                      }))
                    }
                    token={session.token}
                    theme={draft.theme}
                  />
                </div>

                {/* Social Links */}
                <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-base font-bold pb-2 border-b border-neutral-200">
                    소셜 미디어 & 지도 연동 설정
                  </h2>
                  <p className="text-xs text-neutral-500">
                    URL을 입력하면 홈페이지 상담·푸터 영역과 JSON-LD 구조화 데이터에 자동으로 연결됩니다. 비워두면 해당 버튼이 숨겨집니다.
                  </p>
                  {(
                    [
                      { key: 'kakaoChannelUrl', label: '카카오톡 채널 URL' },
                      { key: 'naverBlogUrl', label: '네이버 블로그 URL' },
                      { key: 'instagramUrl', label: '인스타그램 URL' },
                      { key: 'youtubeUrl', label: '유튜브 채널 URL' },
                      { key: 'mapShareUrl', label: '지도 바로가기 URL (네이버/카카오맵)' },
                    ] as const
                  ).map((item) => (
                    <div key={item.key}>
                      <label className="block text-xs font-semibold mb-1.5">{item.label}</label>
                      <input
                        type="url"
                        value={draft.social[item.key]}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            social: { ...prev.social, [item.key]: e.target.value },
                          }))
                        }
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. INQUIRIES TAB */}
          {activeTab === 'inquiries' && (
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold">상담 문의 접수 내역</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    홈페이지에서 신청된 입소·등급·복지용구 상담 내역을 관리합니다.
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['전체', '대기중', '상담완료'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryStatusFilter(st)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                        inquiryStatusFilter === st
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white text-neutral-600 border-neutral-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {inquiriesLoading ? (
                <p className="text-sm text-neutral-500 py-8 text-center">문의 내역을 불러오는 중...</p>
              ) : filteredInquiries.length === 0 ? (
                <p className="text-sm text-neutral-500 py-8 text-center">
                  해당 상태의 상담 문의가 없습니다.
                </p>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <div key={inq.id} className="p-4 border border-neutral-200 rounded-lg space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold">{inq.name}</span>
                          <span className="text-neutral-400">·</span>
                          <span className="tabular-nums font-medium">{inq.phone}</span>
                          <span className="text-neutral-400">·</span>
                          <span className="text-xs font-semibold text-orange-700">{inq.serviceType}</span>
                          <span className="text-neutral-400">·</span>
                          <span className="text-xs text-neutral-500 tabular-nums">
                            {new Date(inq.createdAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateInquiry(
                                inq.id,
                                inq.status === '대기중' ? '상담완료' : '대기중',
                                inq.adminNote
                              )
                            }
                            className={`px-3 py-1 text-xs font-semibold rounded border cursor-pointer ${
                              inq.status === '상담완료'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {inq.status} (전환)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="p-1.5 text-red-600 border border-red-200 rounded hover:bg-red-50 cursor-pointer"
                            aria-label="문의 삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded border border-neutral-200">
                        {inq.message}
                      </p>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={inq.adminNote}
                          onChange={(e) =>
                            setInquiries((prev) =>
                              prev.map((item) =>
                                item.id === inq.id ? { ...item, adminNote: e.target.value } : item
                              )
                            )
                          }
                          placeholder="관리자 상담 메모 입력..."
                          className="flex-1 px-3 py-1.5 text-xs border border-neutral-300 rounded"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateInquiry(inq.id, inq.status, inq.adminNote)}
                          className="px-3 py-1.5 text-xs font-medium bg-neutral-900 text-white rounded cursor-pointer whitespace-nowrap"
                        >
                          메모 저장
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. ACCOUNT & RESET SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold pb-2 border-b border-neutral-200">
                  관리자 계정 보안 설정
                </h2>
                {adminStatus.usingEnvSecret ? (
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    현재 서버 환경 변수(Secrets)의 <strong>ADMIN_PASSWORD</strong>로 관리자 인증이
                    보호되고 있습니다. 비밀번호를 변경하려면 AI Studio의 Secrets 패널에서 값을
                    수정해 주세요.
                  </p>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">관리자 이메일</label>
                      <input
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">현재 비밀번호</label>
                      <input
                        type="password"
                        required
                        value={currentPw}
                        onChange={(e) => setCurrentPw(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        새 비밀번호 (6자 이상)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-neutral-300 rounded-lg"
                      />
                    </div>
                    {pwMsg && <p className="text-xs font-medium text-emerald-700">{pwMsg}</p>}
                    {pwErr && <p className="text-xs font-medium text-red-700">{pwErr}</p>}
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-semibold text-white rounded-lg cursor-pointer"
                      style={{ backgroundColor: draft.theme.accentColor }}
                    >
                      계정 정보 변경
                    </button>
                  </form>
                )}
              </div>

              <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
                <h2 className="text-base font-bold pb-2 border-b border-neutral-200">
                  초기 샘플 콘텐츠 복원
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  모든 텍스트, 테마 색상, 서비스 소개, 샘플 게시글을 JH 건강한 복지센터의 최초 기본
                  구성(크림 배경 · 주황 포인트)으로 되돌립니다.
                </p>

                {!resetConfirmOpen ? (
                  <button
                    type="button"
                    onClick={() => setResetConfirmOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-red-300 text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>초기 샘플 상태로 되돌리기</span>
                  </button>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg space-y-3">
                    <p className="text-xs font-semibold text-red-800">
                      수정하신 모든 디자인과 게시글이 기본 샘플로 대체됩니다. 계속하시겠습니까?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await onResetSiteData();
                          setResetConfirmOpen(false);
                          setSaveNotice('초기 샘플 데이터로 복원되었습니다.');
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-red-600 text-white rounded cursor-pointer"
                      >
                        예, 초기화합니다
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetConfirmOpen(false)}
                        className="px-3.5 py-1.5 text-xs font-medium bg-white border border-neutral-300 rounded cursor-pointer"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
