import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_NAME, SITE_URL } from '../lib/site';

interface Props {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

function setMeta(attr: 'name' | 'property', key: string, content: string | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!content) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string | undefined) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

export function truncate(text: string | undefined, max = 160): string | undefined {
  if (!text) return undefined;
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** כותרת, תיאור ותגיות שיתוף (Open Graph) לעמוד */
export function Seo({ title, description, image, type = 'website', noindex }: Props) {
  const { pathname } = useLocation();
  useEffect(() => {
    const full = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
    const origin = SITE_URL || window.location.origin;
    const url = `${origin}${pathname}`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title || SITE_NAME);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', image || `${origin}/og-default.png`);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : undefined);
    setLink('canonical', noindex ? undefined : url);
  }, [title, description, image, type, noindex, pathname]);
  return null;
}
