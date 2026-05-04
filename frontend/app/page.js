import Link from 'next/link';
import { getHeroBlock, getLandingPageContent, mapLinks } from '../lib/cms';
import { getJwtFromCookies } from '../lib/server-auth';
import { getMediaUrl, normalizeCollection, strapiFetch } from '../lib/strapi';

async function getHomeData() {
  try {
    const [landingPage, articles, reviews, collections] = await Promise.all([
      getLandingPageContent(),
      strapiFetch('/api/articles?sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage'),
      strapiFetch('/api/reviews?sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage'),
      strapiFetch('/api/collections?sort=publishedAt:desc&pagination[pageSize]=3&populate[items][populate]=image&populate[owner][fields]=username'),
    ]);

    return {
      landingPage,
      articles: normalizeCollection(articles),
      reviews: normalizeCollection(reviews),
      collections: normalizeCollection(collections),
      error: null,
    };
  } catch (e) {
    return {
      landingPage: null,
      articles: [],
      reviews: [],
      collections: [],
      error: e?.message || 'Failed to load content.',
    };
  }
}

export default async function HomePage() {
  const [data, jwt] = await Promise.all([getHomeData(), getJwtFromCookies()]);
  const isLoggedIn = !!jwt;
  const landing = data.landingPage || {};
  const heroBlock = getHeroBlock(data.landingPage);
  const heroLinks = mapLinks(heroBlock?.links);
  const recentArticles = data.articles.slice(0, 3);
  const recentReviews = data.reviews.slice(0, 3);
  const recentCollections = data.collections.slice(0, 3);
  // Robust image lookup for Strapi 5
  const rawImage = heroBlock?.image;
  const imagePath = rawImage?.url || 
                    rawImage?.data?.attributes?.url || 
                    rawImage?.data?.url || 
                    (Array.isArray(rawImage) ? rawImage[0]?.url : null);
  
  if (!imagePath && heroBlock) {
    console.log('[DEBUG] Hero block found but no image path. Block structure:', JSON.stringify(heroBlock, null, 2));
  }
  
  const heroImageUrl = getMediaUrl(imagePath);
  
  const heroStyle = heroImageUrl
    ? {
      backgroundImage: `linear-gradient(180deg, rgba(9, 10, 16, 0.58), rgba(9, 10, 16, 0.80)), url(${heroImageUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    }
    : undefined;

  return (
    <main className="stack">
      {data.error ? (
        <section className="card">
          <h1>Content unavailable</h1>
          <p className="muted">{data.error}</p>
        </section>
      ) : null}

      <section className={`hero${heroImageUrl ? ' hero--image' : ''}`} style={heroStyle}>
        <div className="hero__copy">
          <div className="kicker">{data.landingPage?.title || 'Landing Page'}</div>
          <h1>{heroBlock?.heading || 'Discover the latest releases, builds, and collections'}</h1>
          <p className="muted">
            {data.landingPage?.description || 'Read news and product reviews from authors, then sign in to post your collection and review other collectors.'}
          </p>

          <div className="hero__actions">
            {heroLinks.length ? (
              heroLinks.map((l) => {
                const cls = l.type === 'PRIMARY' ? 'btn btn--primary' : 'btn btn--secondary';
                if (l.isExternal) {
                  return (
                    <a key={`${l.href}-${l.label}`} className={cls} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  );
                }

                return (
                  <Link key={`${l.href}-${l.label}`} className={cls} href={l.href}>
                    {l.label}
                  </Link>
                );
              })
            ) : (
              <>
                <Link className="btn btn--primary" href="/news">Browse news</Link>
                <Link className="btn btn--secondary" href="/collections">Browse collections</Link>
                <Link className="btn btn--secondary" href="/reviews">Browse reviews</Link>
              </>
            )}
          </div>
        </div>

      </section>

      <section className="stack">
        <div className="stack">
          <h2>{landing.latestNewsTitle || 'Latest news'}</h2>
          {recentArticles.length === 0 ? (
            <p className="muted">{landing.latestNewsEmptyText || 'No news yet.'}</p>
          ) : (
            <div className="grid-3" role="list">
              {recentArticles.map((a) => (
                <Link key={a.id} role="listitem" className="tile" href={`/news/${a.slug}`}>
                  <div className="tile__cover">
                    <img src={getMediaUrl(a.coverImage?.url)} alt="" className="tile__img" />
                  </div>
                  <div className="tile__content">
                    <div className="tile__title">{a.title}</div>
                    {a.excerpt ? <div className="tile__meta muted">{a.excerpt}</div> : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p>
            <Link href={landing.latestNewsCtaHref || '/news'}>{landing.latestNewsCtaLabel || 'View all news'}</Link>
          </p>
        </div>
 
        <div className="stack">
          <h2>{landing.latestReviewsTitle || 'Latest reviews'}</h2>
          {recentReviews.length === 0 ? (
            <p className="muted">{landing.latestReviewsEmptyText || 'No reviews yet.'}</p>
          ) : (
            <div className="grid-3" role="list">
              {recentReviews.map((r) => (
                <Link key={r.id} role="listitem" className="tile" href={`/reviews/${r.slug}`}>
                  <div className="tile__cover">
                    <img src={getMediaUrl(r.coverImage?.url)} alt="" className="tile__img" />
                  </div>
                  <div className="tile__content">
                    <div className="tile__title">{r.title}</div>
                    {r.productName ? <div className="tile__meta muted">Product: {r.productName}</div> : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p>
            <Link href={landing.latestReviewsCtaHref || '/reviews'}>{landing.latestReviewsCtaLabel || 'View all reviews'}</Link>
          </p>
        </div>
 
        <div className="stack">
          <h2>{landing.latestCollectionsTitle || 'Latest collections'}</h2>
          {recentCollections.length === 0 ? (
            <p className="muted">{landing.latestCollectionsEmptyText || 'No collections yet.'}</p>
          ) : (
            <div className="grid-3" role="list">
              {recentCollections.map((c) => {
                const firstImage = c.items?.[0]?.image;
                return (
                  <Link key={c.id} role="listitem" className="tile" href={`/collections/${c.slug}`}>
                    <div className="tile__cover">
                      <img src={getMediaUrl(firstImage?.url)} alt="" className="tile__img" />
                    </div>
                    <div className="tile__content">
                      <div className="tile__title">{c.title}</div>
                      <div className="tile__meta muted">
                        By {c.owner?.username || c.owner?.attributes?.username || 'Hobbyist'}
                        {c.description ? ` · ${c.description}` : ''}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          <p>
            <Link href={landing.latestCollectionsCtaHref || '/collections'}>{landing.latestCollectionsCtaLabel || 'Browse collections'}</Link>
          </p>
        </div>

        {!isLoggedIn && (
          <div className="card">
            <h3>{landing.postCardTitle || 'Post yours'}</h3>
            <p className="muted">{landing.postCardDescription || 'Sign in to post your collection and review other collections.'}</p>
            <div className="hero__actions">
              <Link className="btn btn--secondary" href={landing.postCardAccountCtaHref || '/account'}>{landing.postCardAccountCtaLabel || 'Go to account'}</Link>
              <Link className="btn btn--primary" href={landing.postCardCollectionCtaHref || '/collections/new'}>{landing.postCardCollectionCtaLabel || 'Post a collection'}</Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
