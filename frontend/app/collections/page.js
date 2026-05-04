import Link from 'next/link';
import { getCollectionsPageContent } from '../../lib/cms';
import { getJwtFromCookies } from '../../lib/server-auth';
import { normalizeCollection, strapiFetch, getMediaUrl } from '../../lib/strapi';

export const metadata = { title: 'Collections — Hobbyist' };

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return '1d ago';
  return `${days}d ago`;
}

async function getCollectionsData() {
  try {
    const jwt = await getJwtFromCookies();
    const [pageContent, collectionsPayload, userRes] = await Promise.all([
      getCollectionsPageContent(),
      strapiFetch('/api/collections?sort=publishedAt:desc&pagination[pageSize]=40&populate[0]=owner&populate[1]=items.image', { token: jwt }),
      jwt ? strapiFetch('/api/users/me', { token: jwt }).catch(() => null) : null
    ]);

    const collections = normalizeCollection(collectionsPayload);
    return { pageContent, collections, isAuthed: Boolean(jwt), currentUser: userRes };
  } catch (e) {
    return { pageContent: null, collections: [], isAuthed: false, currentUser: null };
  }
}

function MosaicPreview({ previews = [] }) {
  const colors = [
    'rgba(255,255,255,0.05)',
    'rgba(255,255,255,0.04)',
    'rgba(255,255,255,0.03)',
    'rgba(255,255,255,0.06)',
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '1.4fr 1fr',
      gridTemplateRows: '1fr 1fr',
      gap: 3,
      aspectRatio: '4/3',
      borderRadius: '14px 14px 0 0',
      overflow: 'hidden',
      background: 'rgba(0,0,0,0.2)',
    }}>
      <div style={{
        gridRow: '1 / 3',
        background: previews[0] ? 'transparent' : colors[0],
        overflow: 'hidden',
      }}>
        {previews[0] ? (
          <img src={previews[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[0] }} />
        )}
      </div>
      <div style={{ background: colors[1], overflow: 'hidden' }}>
        {previews[1] ? (
          <img src={previews[1]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[1] }} />
        )}
      </div>
      <div style={{ background: colors[2], overflow: 'hidden' }}>
        {previews[2] ? (
          <img src={previews[2]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: colors[2] }} />
        )}
      </div>
    </div>
  );
}

export default async function CollectionsIndexPage({ searchParams }) {
  const { pageContent, collections, isAuthed, currentUser } = await getCollectionsData();
  const resolvedParams = await searchParams;
  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  const q = String(resolvedParams?.q || '').trim().toLowerCase();
  const filtered = q
    ? collections.filter((c) =>
      String(c.title || '').toLowerCase().includes(q) ||
      String(c.description || '').toLowerCase().includes(q)
    )
    : collections;

  const myCollections = filtered.filter(c => currentUser && c.owner?.id == currentUser.id);
  const otherCollections = filtered.filter(c => !currentUser || c.owner?.id != currentUser.id);

  const renderGrid = (items) => (
    <div style={{
      display: 'grid',
      gap: 20,
      gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    }}>
      {items.map((c) => {
        const galleryItems = Array.isArray(c.items) ? c.items : [];
        const previews = galleryItems.slice(0, 3).map(it => getMediaUrl(it.image?.url));
        
        return (
          <Link key={c.slug || c.id} href={`/collections/${c.slug}`} style={{ textDecoration: 'none' }}>
            <div style={{
              border: '1px solid rgba(255,255,255,0.09)',
              borderRadius: 16,
              overflow: 'hidden',
              background: 'rgba(255,255,255,0.03)',
              transition: 'background 0.15s',
            }} className="collection-card">

              <MosaicPreview previews={previews} />

              <div style={{ padding: '12px 14px' }}>
                <div style={{
                  fontWeight: 700, fontSize: 15,
                  letterSpacing: '-0.01em', marginBottom: 6,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {c.title}
                </div>
                <div style={{
                  fontSize: 12, color: 'rgba(255,255,255,0.45)',
                  display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
                }}>
                  <span>By <span style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>{c.owner?.username || 'user'}</span></span>
                  <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                  <span>{galleryItems.length} photos</span>
                  <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                  <span>{timeAgo(c.publishedAt)}</span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>

      {/* Page Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start',
        justifyContent: 'space-between', flexWrap: 'wrap',
        gap: 16, marginBottom: 28,
      }}>
        <div>
          <div className="kicker">{header.kicker || 'Hobbyist'}</div>
          <h1 style={{ marginTop: 6 }}>{header.title || 'Collections'}</h1>
          <p className="muted">{header.description || 'Browse hobby collections curated by the community.'}</p>
        </div>

        {isAuthed ? (
          <Link href="/collections/new" className="btn btn--primary" style={{ alignSelf: 'center' }}>
            + New Collection
          </Link>
        ) : (
          <Link href={pageContent?.loginPrompt?.href || "/login"} className="btn btn--secondary" style={{ alignSelf: 'center', fontSize: 14 }}>
            {pageContent?.loginPrompt?.label || 'Log in to create a collection'}
          </Link>
        )}
      </div>

      {/* Search bar */}
      <div style={{ marginBottom: 40 }}>
        <form action="/collections" method="GET">
          <input
            type="search"
            name="q"
            defaultValue={resolvedParams?.q || ''}
            placeholder={pageContent?.searchPlaceholder || "Search collections..."}
            style={{
              width: '100%', maxWidth: 420,
              padding: '10px 14px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.10)',
              background: 'rgba(255,255,255,0.04)',
              color: 'inherit',
              fontSize: 14,
            }}
          />
        </form>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🗂️</div>
          <h3>{emptyState.title || 'No collections yet'}</h3>
          <p className="muted">{emptyState.description || 'Be the first to share your hobby collection!'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label && (
            <div style={{ marginTop: 16 }}>
              <Link className="btn btn--primary" href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </div>
          )}
        </div>
      ) : (
        <>
          {myCollections.length > 0 && (
            <section style={{ marginBottom: 48 }}>
              <h2 style={{ fontSize: 20, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                My Collections <span className="kicker" style={{ fontSize: 12, padding: '2px 8px' }}>{myCollections.length}</span>
              </h2>
              {renderGrid(myCollections)}
            </section>
          )}

          {otherCollections.length > 0 && (
            <section>
              <h2 style={{ fontSize: 20, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                Community Collections <span className="kicker" style={{ fontSize: 12, padding: '2px 8px' }}>{otherCollections.length}</span>
              </h2>
              {renderGrid(otherCollections)}
            </section>
          )}
        </>
      )}

      <style>{`
        .collection-card:hover {
          background: rgba(255,255,255,0.06) !important;
        }
      `}</style>
    </main>
  );
}
