import Link from 'next/link';
import { getReviewsPageContent } from '../../lib/cms';
import { normalizeCollection, strapiFetch, getMediaUrl } from '../../lib/strapi';

export const metadata = { title: 'Reviews — Hobbyist' };

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function getCoverUrl(item) {
  if (!item) return null;
  return getMediaUrl(item?.coverImage?.url || item?.coverImage?.data?.attributes?.url);
}

function StarRating({ rating, outOf = 10, large = false }) {
  const stars = 5;
  const filled = Math.round(((rating || 0) / outOf) * stars);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ color: '#f5c542', fontSize: large ? 18 : 14, letterSpacing: 2 }}>
        {'★'.repeat(filled)}
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>{'★'.repeat(stars - filled)}</span>
      </span>
      <span style={{
        fontSize: large ? 15 : 12,
        color: 'rgba(255,255,255,0.5)', marginLeft: 2, fontWeight: large ? 700 : 400,
      }}>
        {rating || 0}/{outOf}
      </span>
    </span>
  );
}

function PlaceholderImage() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(255,255,255,0.2)', fontSize: 13, letterSpacing: '0.08em',
    }}>
      IMAGE
    </div>
  );
}

async function getReviewsData() {
  try {
    const [pageContent, reviewsPayload] = await Promise.all([
      getReviewsPageContent(),
      strapiFetch('/api/reviews?sort=publishedAt:desc&pagination[pageSize]=20&populate[0]=coverImage&populate[1]=author'),
    ]);

    const reviews = normalizeCollection(reviewsPayload);
    return { pageContent, reviews };
  } catch (e) {
    return { pageContent: null, reviews: [] };
  }
}

export default async function ReviewsIndexPage() {
  const { pageContent, reviews } = await getReviewsData();
  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  // Find top rated (highest rating)
  const sortedByRating = [...reviews].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  const TOP_RATED = sortedByRating.slice(0, 3);
  const LATEST = reviews;

  const OUT_OF = 10;

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', flexWrap: 'wrap',
        gap: 16, marginBottom: 40,
      }}>
        <div>
          <div className="kicker">{header.kicker || 'Hobbyist'}</div>
          <h1 style={{ marginTop: 6, fontSize: 'clamp(32px, 5vw, 48px)' }}>{header.title || 'Reviews'}</h1>
          <p className="muted" style={{ fontSize: 18, maxWidth: 600 }}>
            {header.description || 'Honest, in-depth reviews of the latest kits, tools, and accessories.'}
          </p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⭐️</div>
          <h3>{emptyState.title || 'No reviews yet'}</h3>
          <p className="muted">{emptyState.description || 'Check back later for our latest product reviews!'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label && (
            <div style={{ marginTop: 16 }}>
              <Link className="btn btn--primary" href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </div>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid', gap: 32,
        }} className="reviews-layout">

          {/* Left: Latest Reviews Feed */}
          <div style={{ display: 'grid', gap: 24 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
              marginBottom: 8,
            }}>
              Latest Reviews
            </div>

            {LATEST.map(review => (
              <Link key={review.id} href={`/reviews/${review.slug}`} style={{ textDecoration: 'none' }}>
                <article style={{
                  display: 'flex', gap: 20,
                  padding: 24, borderRadius: 20,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  transition: 'background 0.2s',
                }} className="review-card">

                  {/* Thumbnail */}
                  <div style={{
                    width: 140, height: 140, borderRadius: 12, flexShrink: 0,
                    overflow: 'hidden', background: 'rgba(0,0,0,0.25)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }} className="review-thumb">
                    {getCoverUrl(review) ? (
                      <img src={getCoverUrl(review)} alt={review.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <PlaceholderImage />
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

                    {/* Category + Date */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8,
                      fontSize: 12, color: 'rgba(255,255,255,0.4)',
                    }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 999,
                        border: '1px solid rgba(255,255,255,0.1)',
                        background: 'rgba(255,255,255,0.03)',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}>
                        {review.category || 'Review'}
                      </span>
                      <span>·</span>
                      <span>{formatDate(review.publishedAt)}</span>
                    </div>

                    <h3 style={{
                      fontSize: 20, fontWeight: 700, lineHeight: 1.3,
                      letterSpacing: '-0.01em', marginBottom: 12,
                    }}>
                      {review.title}
                    </h3>

                    <p style={{
                      fontSize: 14, color: 'rgba(255,255,255,0.5)',
                      lineHeight: 1.5, marginBottom: 16,
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                      overflow: 'hidden', flex: 1,
                    }}>
                      {review.summary || review.excerpt}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        fontSize: 16, fontWeight: 800, color: '#f5c542',
                        background: 'rgba(245,197,66,0.1)', padding: '4px 10px',
                        borderRadius: 8, border: '1px solid rgba(245,197,66,0.2)',
                      }}>
                        {review.rating || 0}<span style={{ fontSize: 12, color: 'rgba(245,197,66,0.5)' }}>/{OUT_OF}</span>
                      </div>
                      <StarRating rating={review.rating} outOf={OUT_OF} />
                    </div>
                  </div>

                </article>
              </Link>
            ))}
          </div>

          {/* Right: Top Rated Sidebar */}
          {TOP_RATED.length > 0 && (
            <aside style={{ display: 'grid', gap: 24, alignContent: 'start' }}>
              <div style={{
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 20, padding: '24px',
                background: 'rgba(255,255,255,0.02)',
              }}>
                <div style={{
                  fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
                  textTransform: 'uppercase', color: '#f5c542',
                  marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  <span style={{ fontSize: 16 }}>🏆</span> {pageContent?.topRatedLabel || 'Top Rated'}
                </div>

                <div style={{ display: 'grid', gap: 20 }}>
                  {TOP_RATED.map((review, i) => (
                    <Link key={review.id} href={`/reviews/${review.slug}`} style={{ textDecoration: 'none' }}>
                      <div style={{
                        display: 'flex', gap: 12, alignItems: 'center',
                        paddingTop: i === 0 ? 0 : 20,
                        borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.06)',
                      }} className="top-rated-item">
                        {/* Number */}
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%',
                          background: 'rgba(245,197,66,0.1)',
                          border: '1px solid rgba(245,197,66,0.2)',
                          color: '#f5c542', fontSize: 13, fontWeight: 800,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          {i + 1}
                        </div>
                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 14, fontWeight: 600, lineHeight: 1.3,
                            marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                          }} className="top-rated-title">
                            {review.productName || review.title}
                          </div>
                          <StarRating rating={review.rating} outOf={OUT_OF} />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          )}

        </div>
      )}

      <style>{`
        @media (min-width: 900px) {
          .reviews-layout { grid-template-columns: 1fr 320px !important; }
        }
        @media (max-width: 899px) {
          .reviews-layout { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 600px) {
          .review-card { flex-direction: column !important; padding: 16px !important; }
          .review-thumb { width: 100% !important; height: 180px !important; }
        }
        .review-card:hover {
          background: rgba(255,255,255,0.05) !important;
          border-color: rgba(255,255,255,0.1) !important;
        }
        .top-rated-item:hover .top-rated-title {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}
