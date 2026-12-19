// JSON-LD builders. Every page outputs one @graph that references these ids.
import { SITE, APP } from '../config';
import { getDict, getLocale } from '../i18n';

export const abs = (site: URL | string, path: string) => new URL(path, site).toString();

export function baseGraph(site: URL | string, lang = 'en') {
  const t = getDict(lang);
  const inLanguage = lang === 'en' ? 'en-US' : getLocale(lang).tag;
  const ORG = abs(site, '/#organization');
  const WEB = abs(site, '/#website');
  const APPID = abs(site, '/#app');
  const sameAs = [APP.appStore, APP.googlePlay].filter(Boolean);
  return {
    ids: { ORG, WEB, APPID },
    organization: {
      '@type': 'Organization',
      '@id': ORG,
      name: SITE.publisher,
      url: abs(site, '/'),
      logo: { '@type': 'ImageObject', url: abs(site, '/img/icon-192.png'), width: 192, height: 192 },
      email: SITE.email,
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: SITE.email, availableLanguage: ['English', 'French'] },
      brand: { '@type': 'Brand', name: SITE.name },
      knowsAbout: ['Art history', 'Painting', 'Art movements', 'Museum collections', 'Mobile learning'],
      ...(sameAs.length ? { sameAs } : {}),
    },
    website: {
      '@type': 'WebSite',
      '@id': WEB,
      url: abs(site, '/'),
      name: SITE.name,
      description: t.site.description,
      inLanguage,
      publisher: { '@id': ORG },
    },
    app: {
      '@type': 'MobileApplication',
      '@id': APPID,
      name: SITE.appName,
      alternateName: SITE.name,
      description: t.site.description,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'iOS 17.0 or later, Android 8.0 or later',
      publisher: { '@id': ORG },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', category: 'free' },
      isAccessibleForFree: true,
      screenshot: abs(site, '/img/widget-home-screen.webp'),
      image: abs(site, '/img/icon-192.png'),
      featureList: t.site.features,
      ...(sameAs.length ? { downloadUrl: sameAs, installUrl: sameAs, sameAs } : {}),
    },
  };
}

export function breadcrumbs(site: URL | string, items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(site, it.path) })),
  };
}

export function faqPage(site: URL | string, path: string, qa: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    '@id': abs(site, path) + '#faq',
    mainEntity: qa.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  };
}

export const SPEAKABLE = { '@type': 'SpeakableSpecification', cssSelector: ['.article-summary', '.key-takeaway', 'h2'] };
