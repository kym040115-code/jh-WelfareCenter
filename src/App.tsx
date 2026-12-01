/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { PublicSite } from './components/PublicSite';
import { SeoHeadManager } from './components/SeoHeadManager';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData';
import type { AdminStatusResponse, AuthSession, SiteData } from './types/cms';

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse>({
    configured: false,
    usingEnvSecret: false,
    claimedEmailHint: 'kym040115@gmail.com',
  });
  const [session, setSession] = useState<AuthSession | null>(null);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      try {
        const [siteRes, statusRes] = await Promise.all([
          fetch('/api/site'),
          fetch('/api/admin/status'),
        ]);
        if (active && siteRes.ok) {
          const data = (await siteRes.json()) as SiteData;
          setSiteData(data);
        }
        if (active && statusRes.ok) {
          const status = (await statusRes.json()) as AdminStatusResponse;
          setAdminStatus(status);
        }
      } catch {
        // Keep initial default data if network temporarily unavailable
      }
    };
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  // Apply dynamic CSS custom properties for typography and theme colors
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--jh-bg', siteData.theme.backgroundColor);
    root.style.setProperty('--jh-text', siteData.theme.textColor);
    root.style.setProperty('--jh-font-heading', `'${siteData.theme.headingFont}', serif`);
    root.style.setProperty('--jh-font-body', `'${siteData.theme.bodyFont}', sans-serif`);
  }, [siteData.theme]);

  const handleOpenAdmin = () => {
    if (session && session.expiresAt > Date.now()) {
      setViewMode('admin');
    } else {
      setSession(null);
      setAuthModalOpen(true);
    }
  };

  const handleAuthenticated = (nextSession: AuthSession) => {
    setSession(nextSession);
    setAdminStatus((prev) => ({
      ...prev,
      configured: true,
      claimedEmailHint: nextSession.email,
    }));
    setAuthModalOpen(false);
    setViewMode('admin');
  };

  const handleSaveSiteData = async (nextData: SiteData) => {
    if (!session) throw new Error('관리자 인증이 필요합니다.');
    const res = await fetch('/api/site', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify(nextData),
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) {
        setSession(null);
        setViewMode('public');
        setAuthModalOpen(true);
      }
      throw new Error(data.error || '저장에 실패했습니다.');
    }
    setSiteData(data as SiteData);
  };

  const handleResetSiteData = async () => {
    if (!session) return;
    const res = await fetch('/api/site/reset', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    });
    if (res.ok) {
      const data = (await res.json()) as SiteData;
      setSiteData(data);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setViewMode('public');
  };

  return (
    <>
      <SeoHeadManager siteData={siteData} />

      {viewMode === 'admin' && session ? (
        <AdminDashboard
          siteData={siteData}
          session={session}
          adminStatus={adminStatus}
          onSiteDataChange={setSiteData}
          onSaveSiteData={handleSaveSiteData}
          onResetSiteData={handleResetSiteData}
          onExitToPublic={() => setViewMode('public')}
          onLogout={handleLogout}
          onSessionUpdated={(next) => setSession(next)}
        />
      ) : (
        <PublicSite
          siteData={siteData}
          isAdminLoggedIn={Boolean(session && session.expiresAt > Date.now())}
          onOpenAdmin={handleOpenAdmin}
        />
      )}

      <AdminAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        adminStatus={adminStatus}
        theme={siteData.theme}
        onAuthenticated={handleAuthenticated}
      />
    </>
  );
}
