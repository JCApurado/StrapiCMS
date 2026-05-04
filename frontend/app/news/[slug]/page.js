export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { normalizeCollection, normalizeEntity, strapiFetch, getMediaUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';
import SaveButton from '../../components/SaveButton';
import Engagement from '../../components/Engagement';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  return { title: `${resolvedParams?.slug || 'Article'} — Hobbyist` };
}

async function getArticleData(slug) {
  try {
    const [articlePayload, relatedPayload, jwt] = await Promise.all([
      strapiFetch(`/api/articles?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[0]=coverImage&populate[1]=author`),
      strapiFetch(`/api/articles?filters[slug][$ne]=${encodeURIComponent(slug)}&sort=publishedAt:desc&pagination[pageSize]=3&populate=coverImage`),
      getJwtFromCookies()
    ]);
    const articles = normalizeCollection(articlePayload);
    const related = normalizeCollection(relatedPayload);
    return { article: articles[0] || null, related, isLoggedIn: Boolean(jwt) };
  } catch {
    return { article: null, related: [], isLoggedIn: false };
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

// Renders plain body text — replace with a rich text renderer later (e.g. react-markdown)
function ArticleBody({ body }) {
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

export default async function ArticleDetailPage({ params }) {
  const resolvedParams = await params;
  const { article: ARTICLE, related: RELATED, isLoggedIn: IS_LOGGED_IN } = await getArticleData(resolvedParams.slug);

  if (!ARTICLE) {
    return (
      <main className="container card" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <Link href="/news" style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32 }}>
          ← Back to News
        </Link>
        <h1>Article not found</h1>
        <p className="muted">This article does not exist or has not been published yet.</p>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Back link */}
      <Link href="/news" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32,
      }}>
        ← Back to News
      </Link>

      {/* Two-column layout */}
      <div style={{
        display: 'grid',
        gap: 40,
        gridTemplateColumns: '1fr',
        alignItems: 'start',
      }} className="article-layout">

        {/* Main Content */}
        <article style={{ minWidth: 0 }}>

          {/* Category + meta */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            marginBottom: 16, flexWrap: 'wrap',
          }}>
            {ARTICLE.category && (
              <span style={{
                padding: '3px 10px', borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.05)',
                fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.6)',
              }}>
                {ARTICLE.category}
              </span>
            )}
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)' }}>
              {formatDate(ARTICLE.publishedAt)} {ARTICLE.readTime ? `· ${ARTICLE.readTime}` : ''}
            </span>
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(24px, 3.5vw, 36px)',
            letterSpacing: '-0.02em', lineHeight: 1.2,
            marginBottom: 16,
          }}>
            {ARTICLE.title}
          </h1>

          {/* Excerpt */}
          {ARTICLE.excerpt && (
            <p style={{
              fontSize: 18, color: 'rgba(255,255,255,0.55)',
              lineHeight: 1.6, marginBottom: 28,
              borderLeft: '3px solid rgba(255,255,255,0.15)',
              paddingLeft: 16,
            }}>
              {ARTICLE.excerpt}
            </p>
          )}

          {/* Author row */}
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
            }}>
              {ARTICLE.author?.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{ARTICLE.author?.username || 'Admin'}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Hobbyist Editorial Team</div>
            </div>

            {/* Save to collection */}
            <SaveButton itemType="article" itemId={ARTICLE.documentId || ARTICLE.id} isLoggedIn={IS_LOGGED_IN} />
          </div>

          {/* Cover image */}
          <div style={{
            aspectRatio: '16/9', borderRadius: 16, overflow: 'hidden',
            background: 'rgba(0,0,0,0.25)', marginBottom: 36,
            border: '1px solid rgba(255,255,255,0.08)',
          }}>
            {getCoverUrl(ARTICLE) ? (
              <img src={getCoverUrl(ARTICLE)} alt={ARTICLE.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            ) : (
              <PlaceholderImage />
            )}
          </div>

          {/* Article body */}
          <ArticleBody body={ARTICLE.content || ARTICLE.body} />

          {/* Interaction Section */}
          <Engagement 
            type="article" 
            id={ARTICLE.documentId || ARTICLE.id} 
            likesCount={ARTICLE.likesCount} 
            dislikesCount={ARTICLE.dislikesCount} 
          />

          {/* Tags / bottom nav */}
          <div style={{
            marginTop: 48, paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', flexWrap: 'wrap', gap: 12,
          }}>
            <Link href="/news" style={{
              fontSize: 13, color: 'rgba(255,255,255,0.45)',
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
              ← Back to News
            </Link>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
              {ARTICLE.category} {ARTICLE.readTime ? `· ${ARTICLE.readTime}` : ''}
            </span>
          </div>
        </article>

        {/* Sidebar */}
        <aside style={{ display: 'grid', gap: 20 }} className="article-sidebar">

          {/* Related articles */}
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
              }}>
                Related Articles
              </div>

              {RELATED.map((a, i) => (
                <Link key={a.slug || a.id} href={`/news/${a.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    padding: '12px 0',
                    borderTop: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.07)',
                  }} className="related-item">
                    {/* Thumbnail */}
                    <div style={{
                      width: 56, height: 42, borderRadius: 8, overflow: 'hidden',
                      background: 'rgba(0,0,0,0.25)', flexShrink: 0,
                      border: '1px solid rgba(255,255,255,0.08)',
                    }}>
                      {getCoverUrl(a) ? (
                        <img src={getCoverUrl(a)} alt={a.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <PlaceholderImage style={{ fontSize: 9 }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13, fontWeight: 600, lineHeight: 1.35,
                        marginBottom: 4,
                        display: '-webkit-box', WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical', overflow: 'hidden',
                      }} className="related-title">
                        {a.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                        {a.category} {a.readTime ? `· ${a.readTime}` : ''}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Save to collection CTA */}
          <div style={{
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16, padding: '18px',
            background: 'rgba(255,255,255,0.03)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🔖</div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Save this article</div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 16 }}>
              Add it to one of your collections to read later.
            </p>
            <SaveButton itemType="article" itemId={ARTICLE.documentId || ARTICLE.id} isLoggedIn={IS_LOGGED_IN} />
          </div>
        </aside>
      </div>

      <style>{`
        @media (min-width: 880px) {
          .article-layout {
            grid-template-columns: 1fr 280px !important;
          }
        }
        .related-item:hover .related-title {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}
