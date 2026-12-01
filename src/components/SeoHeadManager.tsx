import { useEffect } from 'react';
import type { SiteData } from '../types/cms';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SeoHeadManager({ siteData }: { siteData: SiteData }) {
  useEffect(() => {
    const { seo, siteInfo, social } = siteData;

    document.title = seo.metaTitle || siteInfo.centerName;
    upsertMeta('name', 'description', seo.metaDescription);
    upsertMeta('name', 'keywords', seo.keywords);
    upsertMeta('name', 'robots', seo.robotsIndex ? 'index, follow' : 'noindex, nofollow');

    upsertMeta('property', 'og:title', seo.ogTitle || seo.metaTitle);
    upsertMeta('property', 'og:description', seo.ogDescription || seo.metaDescription);
    upsertMeta('property', 'og:site_name', siteInfo.centerName);
    upsertMeta('property', 'og:type', 'website');

    const resolvedUrl =
      seo.canonicalUrl || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');
    if (resolvedUrl) {
      upsertMeta('property', 'og:url', resolvedUrl);
      let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', resolvedUrl);
    }

    if (seo.ogImage) {
      const absoluteImg =
        seo.ogImage.startsWith('http') || typeof window === 'undefined'
          ? seo.ogImage
          : `${window.location.origin}${seo.ogImage}`;
      upsertMeta('property', 'og:image', absoluteImg);
      upsertMeta('name', 'twitter:image', absoluteImg);
    }

    upsertMeta('name', 'twitter:title', seo.ogTitle || seo.metaTitle);
    upsertMeta('name', 'twitter:description', seo.ogDescription || seo.metaDescription);

    // Schema.org JSON-LD Structured Data
    const sameAs = [
      social.naverBlogUrl,
      social.instagramUrl,
      social.youtubeUrl,
      social.kakaoChannelUrl,
    ].filter((u) => typeof u === 'string' && u.startsWith('http'));

    const ldJson = {
      '@context': 'https://schema.org',
      '@type': seo.organizationType || 'LocalBusiness',
      name: siteInfo.centerName,
      description: seo.metaDescription,
      telephone: siteInfo.phone,
      url: resolvedUrl,
      founder: {
        '@type': 'Person',
        name: siteInfo.representative,
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: siteInfo.address,
        addressCountry: 'KR',
      },
      sameAs,
    };

    let scriptEl = document.getElementById('jh-ld-json') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'jh-ld-json';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(ldJson);
  }, [siteData]);

  return null;
}
