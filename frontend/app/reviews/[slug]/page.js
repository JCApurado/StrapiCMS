export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { normalizeCollection, normalizeEntity, strapiFetch, getMediaUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';
import SaveButton from '../../components/SaveButton';
import Engagement from '../../components/Engagement';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  return { title: `${resolvedParams?.slug || 'Review'} — Hobbyist` };
}

async function getReviewData(slug) {
  try {
    const [reviewPayload, relatedPayload, jwt] = await Promise.all([
      strapiFetch(`/api/reviews?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[0]=coverImage&populate[1]=author`),
      strapiFetch(`/api/reviews?filters[slug][$ne]=${encodeURIComponent(slug)}&sort=publishedAt:desc&pagination[pageSize]=3&populate[0]=coverImage&populate[1]=author`),
      getJwtFromCookies()
    ]);
    const reviews = normalizeCollection(reviewPayload);
    const related = normalizeCollection(relatedPayload);
    return { review: reviews[0] || null, related, isLoggedIn: Boolean(jwt) };
  } catch {
    return { review: null, related: [], isLoggedIn: false };
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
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
      <span style={{ color: '#f5c542', fontSize: large ? 22 : 14, letterSpacing: 2 }}>
        {'★'.repeat(filled)}
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>{'★'.repeat(stars - filled)}</span>
      </span>
      <span style={{
        fontSize: large ? 16 : 12,
        color: 'rgba(255,255,255,0.5)', marginLeft: 2, fontWeight: large ? 700 : 400,
      }}>
        {rating || 0}/{outOf}
      </span>
    </span>
  );
}

function PlaceholderImage({ style = {} }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'rgba(255,255,255,0.2)', fontSize: 13, letterSpacing: '0.08em',
      ...style,
    }}>
      IMAGE
    </div>
  );
}

function ReviewBody({ body }) {
  if (!body) return null;
  const paragraphs = body.trim().split('\n').filter(l => l.trim() !== '');
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {paragraphs.map((line, i) => {
        if (line.startsWith('## ')) {
          return (
            <h3 key={i} style={{
              fontSize: 18, fontWeight: 700, marginTop: 8,
              letterSpacing: '-0.01em', color: 'rgba(255,255,255,0.92)',
            }}>
              {line.replace('## ', '')}
            </h3>
          );
        }
        return (
          <p key={i} style={{
            fontSize: 16, lineHeight: 1.75,
            color: 'rgba(255,255,255,0.72)', margin: 0,
          }}>
            {line}
          </p>
        );
      })}
    </div>
  );
}

export default async function ReviewDetailPage({ params }) {
  const resolvedParams = await params;
  const { review: REVIEW, related: RELATED, isLoggedIn: IS_LOGGED_IN } = await getReviewData(resolvedParams.slug);

  if (!REVIEW) {
    return (
      <main className="container card" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <Link href="/reviews" style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32 }}>
          ← Back to Reviews
        </Link>
        <h1>Review not found</h1>
        <p className="muted">This review does not exist or has not been published yet.</p>
      </main>
    );
  }

  const OUT_OF = 10;
  const prosList = Array.isArray(REVIEW.pros) ? REVIEW.pros : [];
  const consList = Array.isArray(REVIEW.cons) ? REVIEW.cons : [];

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Back link */}
      <Link href="/reviews" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32,
      }}>
        ← Back to Reviews
      </Link>

      {/* Two-column layout */}
      <div style={{
        display: 'grid', gap: 40,
        gridTemplateColumns: '1fr', alignItems: 'start',
      }} className="review-layout">

        {/* Main Content */}
        <article style={{ minWidth: 0 }}>

          {/* Category badge */}
          {REVIEW.category && (
            <div style={{ marginBottom: 16 }}>
              <span style={{
                padding: '3px 10px', borderRadius: 999,
                border: '1px solid rgba(245,197,66,0.3)',
                background: 'rgba(245,197,66,0.08)',
                fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
                color: '#f5c542',
              }}>
                ★ {REVIEW.category} Review
              </span>
            </div>
          )}

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(24px, 3.5vw, 36px)',
            letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 12,
          }}>
            {REVIEW.title}
          </h1>

          {/* Product name + date */}
          <div style={{
            fontSize: 13, color: 'rgba(255,255,255,0.4)',
            marginBottom: 20, display: 'flex', gap: 10, flexWrap: 'wrap',
          }}>
            <span>Product: <span style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>{REVIEW.productName || REVIEW.title}</span></span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
            <span>{formatDate(REVIEW.publishedAt)}</span>
          </div>

          {/* Rating + summary card */}
          <div style={{
            border: '1px solid rgba(245,197,66,0.2)',
            borderRadius: 16, padding: '20px 22px',
            background: 'rgba(245,197,66,0.04)',
            marginBottom: 28,
            display: 'grid', gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <StarRating rating={REVIEW.rating} outOf={OUT_OF} large />
              <div style={{
                fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em',
                color: '#f5c542',
              }}>
                {REVIEW.rating || 0}<span style={{ fontSize: 18, color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>/{OUT_OF}</span>
              </div>
            </div>
            {REVIEW.summary && (
              <p style={{
                fontSize: 15, color: 'rgba(255,255,255,0.65)',
                lineHeight: 1.6, margin: 0,
                borderLeft: '3px solid rgba(245,197,66,0.3)',
                paddingLeft: 14,
              }}>
                {REVIEW.summary}
              </p>
            )}
          </div>

          {/* Author + save row */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '14px 0',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 32,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, color: 'rgba(255,255,255,0.7)',
            }}>{REVIEW.author?.username?.[0]?.toUpperCase() || 'A'}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{REVIEW.author?.username || 'Admin'}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Hobbyist Editorial Team</div>
            </div>
            <SaveButton itemType="review" itemId={REVIEW.documentId || REVIEW.id} isLoggedIn={IS_LOGGED_IN} />
          </div>

          {/* Cover image */}
          <div style={{
            aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden',
            background: 'rgba(0,0,0,0.25)', marginBottom: 36,
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            {getCoverUrl(REVIEW) ? (
              <img src={getCoverUrl(REVIEW)} alt={REVIEW.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : <PlaceholderImage />}
          </div>

          {/* Body */}
          <ReviewBody body={REVIEW.content || REVIEW.body} />

          {/* Pros & Cons */}
          {(prosList.length > 0 || consList.length > 0) && (
            <div style={{
              display: 'grid', gap: 16, marginTop: 40,
              gridTemplateColumns: '1fr 1fr',
            }} className="pros-cons">
              {/* Pros */}
              <div style={{
                border: '1px solid rgba(100,220,100,0.2)',
                borderRadius: 14, padding: '16px 18px',
                background: 'rgba(100,220,100,0.04)',
              }}>
                <div style={{
                  fontSize: 12, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: 'rgba(100,220,100,0.7)',
                  marginBottom: 12,
                }}>✓ Pros</div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                  {prosList.map((p, i) => (
                    <li key={i} style={{
                      fontSize: 14, color: 'rgba(255,255,255,0.65)',
                      lineHeight: 1.5, display: 'flex', gap: 8,
                    }}>
                      <span style={{ color: 'rgba(100,220,100,0.7)', flexShrink: 0 }}>+</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Cons */}
              <div style={{
                border: '1px solid rgba(220,100,100,0.2)',
                borderRadius: 14, padding: '16px 18px',
                background: 'rgba(220,100,100,0.04)',
              }}>
                <div style={{
                  fontSize: 12, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: 'rgba(220,100,100,0.7)',
                  marginBottom: 12,
                }}>✗ Cons</div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
                  {consList.map((c, i) => (
                    <li key={i} style={{
                      fontSize: 14, color: 'rgba(255,255,255,0.65)',
                      lineHeight: 1.5, display: 'flex', gap: 8,
                    }}>
                      <span style={{ color: 'rgba(220,100,100,0.7)', flexShrink: 0 }}>−</span>
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Verdict */}
          {REVIEW.verdict && (
            <div style={{
              marginTop: 28, padding: '20px 22px',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16, background: 'rgba(255,255,255,0.04)',
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
                marginBottom: 10,
              }}>Verdict</div>
              <p style={{
                fontSize: 15, lineHeight: 1.7,
                color: 'rgba(255,255,255,0.75)', margin: 0, fontStyle: 'italic',
              }}>
                "{REVIEW.verdict}"
              </p>
            </div>
          )}

          {/* Interaction Section */}
          <Engagement 
            type="review" 
            id={REVIEW.documentId || REVIEW.id} 
            likesCount={REVIEW.likesCount} 
            dislikesCount={REVIEW.dislikesCount} 
          />

          {/* Bottom nav */}
          <div style={{
            marginTop: 48, paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <Link href="/reviews" style={{
              fontSize: 13, color: 'rgba(255,255,255,0.45)',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>← Back to Reviews</Link>
            <StarRating rating={REVIEW.rating} outOf={OUT_OF} />
          </div>
        </article>

        {/* Sidebar */}
        <aside style={{ display: 'grid', gap: 20 }} className="review-sidebar">

          {/* Score card */}
          <div style={{
            border: '1px solid rgba(245,197,66,0.2)',
            borderRadius: 16, padding: '20px',
            background: 'rgba(245,197,66,0.04)',
            textAlign: 'center',
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
              marginBottom: 12,
            }}>Overall Score</div>
            <div style={{
              fontSize: 56, fontWeight: 800, letterSpacing: '-0.04em',
              color: '#f5c542', lineHeight: 1,
            }}>
              {REVIEW.rating || 0}
              <span style={{ fontSize: 24, color: 'rgba(255,255,255,0.25)', fontWeight: 400 }}>/{OUT_OF}</span>
            </div>
            <StarRating rating={REVIEW.rating} outOf={OUT_OF} large />
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 8 }}>
              {REVIEW.productName || REVIEW.title}
            </div>
          </div>

          {/* More reviews */}
          {RELATED.length > 0 && (
            <div style={{
              border: '1px solid rgba(255,255,255,0.10)',
              borderRadius: 16, padding: '16px 18px',
              background: 'rgba(255,255,255,0.03)',
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
                marginBottom: 14,
              }}>More Reviews</div>

              {RELATED.map((r, i) => (
                <Link key={r.slug || r.id} href={`/reviews/${r.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    padding: '12px 0',
                    borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
                  }} className="related-review">
                    <div style={{
                      fontSize: 13, fontWeight: 600, lineHeight: 1.35,
                      marginBottom: 6,
                    }} className="related-review-title">
                      {r.title}
                    </div>
                    <StarRating rating={r.rating} outOf={OUT_OF} />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Save CTA */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '18px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔖</div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Save this review</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>
              Add it to one of your collections.
            </p>
            <SaveButton itemType="review" itemId={REVIEW.documentId || REVIEW.id} isLoggedIn={IS_LOGGED_IN} />
          </div>
        </aside>
      </div>

      <style>{`
        @media (min-width: 880px) {
          .review-layout { grid-template-columns: 1fr 280px !important; }
          .pros-cons { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 879px) {
          .pros-cons { grid-template-columns: 1fr !important; }
        }
        .related-review:hover .related-review-title { text-decoration: underline; }
      `}</style>
    </main>
  );
}
