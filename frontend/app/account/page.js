import Link from 'next/link';
import { getJwtFromCookies } from '../../lib/server-auth';
import { strapiFetch, getMediaUrl } from '../../lib/strapi';
import { getUserBookmarks } from '../actions';

async function getMe() {
  const token = await getJwtFromCookies();
  if (!token) return null;

  try {
    const payload = await strapiFetch('/api/users/me', { token });
    return payload;
  } catch {
    return null;
  }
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

export default async function AccountPage() {
  const me = await getMe();
  const { bookmarks } = me ? await getUserBookmarks() : { bookmarks: [] };

  const savedArticles = bookmarks?.filter(b => b.article) || [];
  const savedReviews = bookmarks?.filter(b => b.review) || [];

  return (
    <main className="container" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div style={{ maxWidth: 800, margin: '0 auto', display: 'grid', gap: 40 }}>
        
        <section className="card">
          <h1 style={{ marginBottom: 16 }}>Account</h1>
          {me ? (
            <div style={{ display: 'grid', gap: 16 }}>
              <p className="muted" style={{ margin: 0 }}>Signed in as <strong>{me.username}</strong> ({me.email}).</p>
              
              <div style={{ display: 'flex', gap: 12 }}>
                <form action="/api/auth/logout" method="post">
                  <button type="submit" className="btn btn--secondary">Sign out</button>
                </form>
              </div>
            </div>
          ) : (
            <>
              <p className="muted">You are not signed in.</p>
              <p>
                <Link href="/login">Sign in</Link> or <Link href="/register">register</Link>.
              </p>
            </>
          )}
        </section>

        {me && (
          <section className="card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <h2 style={{ margin: 0 }}>🔖 Saved Items</h2>
            </div>

            <div style={{ display: 'grid', gap: 32 }}>
              {/* Articles */}
              <div>
                <h3 style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Articles ({savedArticles.length})
                </h3>
                {savedArticles.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>You haven't saved any articles yet.</p>
                ) : (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {savedArticles.map((b) => {
                      const article = b.article;
                      if (!article) return null;
                      const coverUrl = getMediaUrl(article.coverImage?.url || article.coverImage?.data?.attributes?.url);
                      return (
                        <Link key={b.documentId || b.id} href={`/news/${article.slug}`} style={{ textDecoration: 'none' }}>
                          <div style={{
                            display: 'flex', gap: 16, padding: 12, borderRadius: 12,
                            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                            alignItems: 'center', transition: 'background 0.2s'
                          }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                             onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
                            <div style={{ width: 80, height: 56, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
                              {coverUrl ? <img src={coverUrl} alt={article.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <PlaceholderImage />}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 15, color: '#fff', marginBottom: 4 }}>{article.title}</div>
                              {article.excerpt && <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 400 }}>{article.excerpt}</div>}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Reviews */}
              <div>
                <h3 style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Reviews ({savedReviews.length})
                </h3>
                {savedReviews.length === 0 ? (
                  <p className="muted" style={{ fontSize: 14 }}>You haven't saved any reviews yet.</p>
                ) : (
                  <div style={{ display: 'grid', gap: 12 }}>
                    {savedReviews.map((b) => {
                      const review = b.review;
                      if (!review) return null;
                      const coverUrl = getMediaUrl(review.coverImage?.url || review.coverImage?.data?.attributes?.url);
                      return (
                        <Link key={b.documentId || b.id} href={`/reviews/${review.slug}`} style={{ textDecoration: 'none' }}>
                          <div style={{
                            display: 'flex', gap: 16, padding: 12, borderRadius: 12,
                            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                            alignItems: 'center', transition: 'background 0.2s'
                          }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                             onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}>
                            <div style={{ width: 80, height: 56, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}>
                              {coverUrl ? <img src={coverUrl} alt={review.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <PlaceholderImage />}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 15, color: '#fff', marginBottom: 4 }}>{review.title}</div>
                              <div style={{ fontSize: 13, color: '#f5c542' }}>★ {review.rating}/10 &nbsp;<span style={{ color: 'rgba(255,255,255,0.5)' }}>{review.productName}</span></div>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

          </section>
        )}
      </div>
    </main>
  );
}
