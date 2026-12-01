/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { PublicSite } from './components/PublicSite';
import { SeoHeadManager } from './components/SeoHeadManager';
import { DEFAULT_SITE_DATA } from './data/defaultSiteData';
import type { SiteData } from './types/cms';

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(DEFAULT_SITE_DATA);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      try {
        const siteRes = await fetch('/api/site');
        if (active && siteRes.ok) {
          const data = (await siteRes.json()) as SiteData;
          setSiteData(data);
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
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveSiteData = async (nextData: SiteData) => {
    const res = await fetch('/api/site', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(nextData),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('서버 응답이 올바르지 않습니다. Shared App URL 또는 로그인된 창에서 다시 시도해 주세요.');
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || '저장에 실패했습니다.');
    }
    setSiteData(data as SiteData);
  };

  const handleResetSiteData = async () => {
    const res = await fetch('/api/site/reset', {
      method: 'POST',
    });
    if (res.ok) {
      const data = (await res.json()) as SiteData;
      setSiteData(data);
    }
  };

  return (
    <>
      <SeoHeadManager siteData={siteData} />

      {viewMode === 'admin' ? (
        <AdminDashboard
          siteData={siteData}
          onSiteDataChange={setSiteData}
          onSaveSiteData={handleSaveSiteData}
          onResetSiteData={handleResetSiteData}
          onExitToPublic={() => setViewMode('public')}
        />
      ) : (
        <PublicSite siteData={siteData} onOpenAdmin={handleOpenAdmin} />
      )}
    </>
  );
}
