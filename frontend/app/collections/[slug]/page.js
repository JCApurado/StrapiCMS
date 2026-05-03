import Link from 'next/link';
import { normalizeCollection, strapiFetch, getMediaUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  return { title: `${resolvedParams?.slug || 'Collection'} — Hobbyist` };
}

async function getCollectionData(slug) {
  try {
    const [collectionPayload, jwt] = await Promise.all([
      strapiFetch(`/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[0]=owner&populate[1]=articles.coverImage&populate[2]=articles.author&populate[3]=reviews.coverImage&populate[4]=reviews.author`),
      getJwtFromCookies()
    ]);
    const collections = normalizeCollection(collectionPayload);
    return { collection: collections[0] || null, isLoggedIn: Boolean(jwt) };
  } catch {
    return { collection: null, isLoggedIn: false };
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function getCoverUrl(item) {
  if (!item) return null;
  return getMediaUrl(item?.coverImage?.url || item?.coverImage?.data?.attributes?.url);
}

function StarRating({ rating, outOf = 10 }) {
  const stars = 5;
  const filled = Math.round(((rating || 0) / outOf) * stars);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ color: '#f5c542', fontSize: 13 }}>
        {'★'.repeat(filled)}
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>{'★'.repeat(stars - filled)}</span>
      </span>
      <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginLeft: 2 }}>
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
      color: 'rgba(255,255,255,0.2)', fontSize: 11, letterSpacing: '0.08em',
    }}>
      IMAGE
    </div>
  );
}

export default async function CollectionDetailPage({ params }) {
  const resolvedParams = await params;
  const { collection: COLLECTION, isLoggedIn: IS_LOGGED_IN } = await getCollectionData(resolvedParams.slug);

  if (!COLLECTION) {
    return (
      <main className="container card" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 780 }}>
        <Link href="/collections" style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28 }}>
          ← All Collections
        </Link>
        <h1>Collection not found</h1>
        <p className="muted">This collection does not exist or has not been published yet.</p>
      </main>
    );
  }

  // Combine articles and reviews, then sort by published date
  const rawArticles = Array.isArray(COLLECTION.articles) ? COLLECTION.articles : [];
  const rawReviews = Array.isArray(COLLECTION.reviews) ? COLLECTION.reviews : [];

  const mixedItems = [
    ...rawArticles.map(a => ({ ...a, type: 'article' })),
    ...rawReviews.map(r => ({ ...r, type: 'review' }))
  ].sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());

  // Hardcoded comments for now since there isn't a comments schema
  const COMMENTS = [
    {
      id: 1,
      username: 'maria_builds',
      text: 'Amazing collection! The Tamiya primer review is exactly what I needed.',
      createdAt: '2026-05-03T02:00:00.000Z',
    },
    {
      id: 2,
      username: 'keeb_lover',
      text: 'Saved this! The weathering article is 🔥',
      createdAt: '2026-05-03T03:00:00.000Z',
    },
  ];

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 780 }}>

      {/* Back link */}
      <Link href="/collections" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28,
      }}>
        ← All Collections
      </Link>

      {/* Collection Header */}
      <div style={{ marginBottom: 32 }}>
        {/* Avatar + username + meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(255,255,255,0.10)',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 16, flexShrink: 0,
            color: 'rgba(255,255,255,0.8)',
          }}>
            {COLLECTION.owner?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{COLLECTION.owner?.username || 'user'}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>
              {formatDate(COLLECTION.publishedAt)} · {mixedItems.length} items
            </div>
          </div>
        </div>

        {/* Collection title */}
        <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', marginBottom: 0 }}>
          {COLLECTION.title}
        </h1>
        {COLLECTION.description && (
          <p className="muted" style={{ marginTop: 12 }}>{COLLECTION.description}</p>
        )}
      </div>

      {/* Items List */}
      <div style={{ display: 'grid', gap: 0 }}>
        {mixedItems.map((item, i) => (
          <div key={item.id}>
            <Link href={`/${item.type === 'article' ? 'news' : 'reviews'}/${item.slug}`}
              style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', gap: 18, alignItems: 'flex-start',
                padding: '24px 0',
                borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.08)',
              }} className="collection-item">

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Type badge + category + author */}
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.40)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 999,
                      border: '1px solid rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.05)',
                      fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em',
                      color: item.type === 'review' ? '#f5c542' : 'rgba(255,255,255,0.6)',
                    }}>
                      {item.type === 'review' ? '★ Review' : '📰 Article'}
                    </span>
                    {item.category && <span>In <span style={{ color: 'rgba(255,255,255,0.65)', fontWeight: 600 }}>{item.category}</span></span>}
                    <span>· By {item.author?.username || 'Admin'}</span>
                  </div>

                  {/* Title */}
                  <div style={{
                    fontSize: 'clamp(15px, 1.8vw, 18px)',
                    fontWeight: 700, lineHeight: 1.3,
                    letterSpacing: '-0.01em', marginBottom: 8,
                  }} className="item-title">
                    {item.title}
                  </div>

                  {/* Excerpt */}
                  <div style={{
                    fontSize: 14, color: 'rgba(255,255,255,0.5)',
                    lineHeight: 1.55, marginBottom: 12,
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden',
                  }}>
                    {item.excerpt || item.summary}
                  </div>

                  {/* Footer */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    {item.rating !== null && item.rating !== undefined && <StarRating rating={item.rating} />}
                    <span style={{
                      fontSize: 12, color: 'rgba(255,255,255,0.35)',
                      borderLeft: (item.rating !== null && item.rating !== undefined) ? '1px solid rgba(255,255,255,0.12)' : 'none',
                      paddingLeft: (item.rating !== null && item.rating !== undefined) ? 12 : 0,
                    }}>
                      {formatDate(item.publishedAt)}
                    </span>
                  </div>
                </div>

                {/* Thumbnail */}
                <div style={{
                  width: 110, height: 80, flexShrink: 0,
                  borderRadius: 10, overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(0,0,0,0.25)',
                }}>
                  {getCoverUrl(item) ? (
                    <img src={getCoverUrl(item)} alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <PlaceholderImage />
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Comments Section */}
      <div style={{
        marginTop: 40, paddingTop: 32,
        borderTop: '1px solid rgba(255,255,255,0.10)',
      }}>
        <h2 style={{ marginBottom: 24 }}>
          Comments <span style={{ color: 'rgba(255,255,255,0.35)', fontWeight: 400 }}>({COMMENTS.length})</span>
        </h2>

        {/* Comment input */}
        {IS_LOGGED_IN ? (
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 14, padding: '14px 16px',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: 24,
          }}>
            <textarea
              placeholder="Add a comment..."
              style={{
                width: '100%', minHeight: 80, resize: 'vertical',
                background: 'transparent', border: 'none', outline: 'none',
                color: 'inherit', fontSize: 14, lineHeight: 1.55,
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn--primary" style={{ fontSize: 13, padding: '8px 16px' }}>
                Post comment
              </button>
            </div>
          </div>
        ) : (
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 14, padding: '16px 18px',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: 24, fontSize: 14,
            color: 'rgba(255,255,255,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 12,
          }}>
            <span>Log in to leave a comment.</span>
            <Link href="/login" className="btn btn--secondary" style={{ fontSize: 13, padding: '7px 14px' }}>
              Log in
            </Link>
          </div>
        )}

        {/* Comments list */}
        {COMMENTS.length === 0 ? (
          <p className="muted" style={{ fontSize: 14 }}>No comments yet. Be the first!</p>
        ) : (
          <div style={{ display: 'grid', gap: 20 }}>
            {COMMENTS.map((c) => (
              <div key={c.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                {/* Avatar */}
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 13, flexShrink: 0,
                  color: 'rgba(255,255,255,0.7)',
                }}>
                  {c.username[0].toUpperCase()}
                </div>
                {/* Comment body */}
                <div style={{
                  flex: 1, border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12, padding: '12px 14px',
                  background: 'rgba(255,255,255,0.03)',
                }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{c.username}</span>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>{timeAgo(c.createdAt)}</span>
                  </div>
                  <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55 }}>
                    {c.text}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .collection-item:hover .item-title {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}
