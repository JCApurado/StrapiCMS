import { getMediaUrl, normalizeEntity, strapiFetch } from './strapi';

const GLOBAL_POPULATE =
  '/api/global' +
  '?populate[banner][populate][link]=*' +
  '&populate[header][populate][logo][populate]=image' +
  '&populate[header][populate][navItems]=*' +
  '&populate[header][populate][cta]=*' +
  '&populate[footer][populate][logo][populate]=image' +
  '&populate[footer][populate][navItems]=*' +
  '&populate[footer][populate][socialLinks][populate]=image';

const LANDING_POPULATE =
  '/api/landing-page' +
  '?populate[blocks][populate]=*';

const NEWS_PAGE_POPULATE =
  '/api/news-page' +
  '?populate[header]=*' +
  '&populate[emptyState][populate][cta]=*';

const REVIEWS_PAGE_POPULATE =
  '/api/reviews-page' +
  '?populate[header]=*' +
  '&populate[emptyState][populate][cta]=*';

const COLLECTIONS_PAGE_POPULATE =
  '/api/collections-page' +
  '?populate[header]=*' +
  '&populate[loginPrompt]=*' +
  '&populate[emptyState][populate][cta]=*';

export async function getGlobalContent() {
  try {
    const payload = await strapiFetch(GLOBAL_POPULATE);
    const data = normalizeEntity(payload?.data);
    return Array.isArray(data) ? data[0] : data;
  } catch {
    return null;
  }
}

export async function getLandingPageContent() {
  try {
    const payload = await strapiFetch(LANDING_POPULATE);
    const data = normalizeEntity(payload?.data);
    return Array.isArray(data) ? data[0] : data;
  } catch {
    return null;
  }
}

export async function getNewsPageContent() {
  try {
    const payload = await strapiFetch(NEWS_PAGE_POPULATE);
    const data = normalizeEntity(payload?.data);
    return Array.isArray(data) ? data[0] : data;
  } catch {
    return null;
  }
}

export async function getReviewsPageContent() {
  try {
    const payload = await strapiFetch(REVIEWS_PAGE_POPULATE);
    const data = normalizeEntity(payload?.data);
    return Array.isArray(data) ? data[0] : data;
  } catch {
    return null;
  }
}

export async function getCollectionsPageContent() {
  try {
    const payload = await strapiFetch(COLLECTIONS_PAGE_POPULATE);
    const data = normalizeEntity(payload?.data);
    return Array.isArray(data) ? data[0] : data;
  } catch {
    return null;
  }
}

export function mapLogo(logo) {
  if (!logo) return null;
  const imageUrl = getMediaUrl(logo?.image?.url || logo?.image?.data?.attributes?.url);
  return {
    href: logo.href || '/',
    label: logo.label || '',
    isExternal: Boolean(logo.isExternal),
    imageUrl,
  };
}

export function mapLinks(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(Boolean)
    .map((l) => ({
      href: l.href || '/',
      label: l.label || l.href || '',
      isExternal: Boolean(l.isExternal),
      isButtonLink: Boolean(l.isButtonLink),
      type: l.type || null,
    }))
    .filter((l) => l.href && l.label);
}

export function getHeroBlock(landingPage) {
  const blocks = landingPage?.blocks;
  if (!Array.isArray(blocks)) return null;
  
  // 1. Try exact match
  const hero = blocks.find((b) => b?.__component?.toLowerCase() === 'blocks.hero');
  if (hero) return hero;
  
  // 2. Fallback: Find any block that looks like a hero (has an image and heading)
  return blocks.find((b) => b?.image || b?.heading) || null;
}
