import { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  path: string;
}

interface UseSEOOptions {
  title: string;
  description: string;
  path: string;
  breadcrumbs?: BreadcrumbItem[];
  faqs?: Array<{ question: string; answer: string }>;
  isToolPage?: boolean;
  toolName?: string;
}

const SITE_ORIGIN = 'https://rajaudiobox.online';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useSEO({
  title,
  description,
  path,
  breadcrumbs,
  faqs,
  isToolPage,
  toolName,
}: UseSEOOptions): void {
  useEffect(() => {
    document.title = title;

    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath === '/' ? '/' : cleanPath}`;

    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Inject dynamic page JSON-LD (BreadcrumbList + SoftwareApplication + FAQPage)
    const scriptId = 'rajaudiobox-dynamic-ld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    const graph: Record<string, unknown>[] = [];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${SITE_ORIGIN}${b.path}`,
        })),
      });
    }

    if (isToolPage && toolName) {
      graph.push({
        '@type': 'WebApplication',
        name: `${toolName} – RajAudioBox`,
        url: canonicalUrl,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'RajAudioBox',
          parentOrganization: {
            '@type': 'Organization',
            name: 'RajToolBox Network',
          },
        },
      });
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      });
    }

    if (graph.length > 0) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      });
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [title, description, path, breadcrumbs, faqs, isToolPage, toolName]);
}
