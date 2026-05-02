'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

const TYPE_OPTIONS = [
  { key: 'news', label: 'News' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'collections', label: 'Collections' },
];

const SORT_OPTIONS = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
];

function IconSearch(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function IconUser(props) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

export default function Topbar({
  isAuthed = false,
  brandLabel = 'Hobbyist',
  brandHref = '/',
  brandIsExternal = false,
  brandImageUrl = null,
  brandTagline = 'News • Reviews • Collections',
  navItems = null,
}) {
  const router = useRouter();
  const pathname = usePathname();

  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('relevance');
  const [types, setTypes] = useState(TYPE_OPTIONS.map((t) => t.key));

  const typesSet = useMemo(() => new Set(types), [types]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    function onMouseDown(e) {
      const el = menuRef.current;
      if (!el) return;
      if (!el.contains(e.target)) setOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [open]);

  useEffect(() => {
    // If you navigate away, close the menu.
    setOpen(false);
  }, [pathname]);

  function toggleType(key) {
    setTypes((prev) => {
      const set = new Set(prev);
      if (set.has(key)) set.delete(key);
      else set.add(key);
      const next = Array.from(set);
      return next.length ? next : prev;
    });
  }

  function onSubmit(e) {
    e.preventDefault();
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (sort && sort !== 'relevance') params.set('sort', sort);

    const normalizedTypes = types.length ? types : TYPE_OPTIONS.map((t) => t.key);
    params.set('types', normalizedTypes.join(','));

    router.push(`/search?${params.toString()}`);
    setOpen(false);
  }

  function onClear() {
    setQuery('');
    setSort('relevance');
    setTypes(TYPE_OPTIONS.map((t) => t.key));
  }

  function NavItem({ item }) {
    if (!item?.href || !item?.label) return null;
    if (item.isExternal) {
      return (
        <a href={item.href} target="_blank" rel="noreferrer">{item.label}</a>
      );
    }

    return <Link href={item.href}>{item.label}</Link>;
  }

  function Brand() {
    if (brandIsExternal) {
      return (
        <a href={brandHref} className="brand__title brand__link" target="_blank" rel="noreferrer">
          {brandImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={brandLabel || ''} src={brandImageUrl} className="brand__logo" />
          ) : null}
          <span>{brandLabel}</span>
        </a>
      );
    }

    return (
      <Link href={brandHref} className="brand__title brand__link">
        {brandImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={brandLabel || ''} src={brandImageUrl} className="brand__logo" />
        ) : null}
        <span>{brandLabel}</span>
      </Link>
    );
  }

  return (
    <header className="topbar">
      <div className="container topbar__inner">
        <div className="brand">
          <Brand />
          <span className="brand__tagline">{brandTagline}</span>
        </div>

        <nav className="nav" aria-label="Primary">
          {navItems?.length ? navItems.map((item) => (
            <NavItem key={`${item.href}-${item.label}`} item={item} />
          )) : (
            <>
              <Link href="/news">News</Link>
              <Link href="/reviews">Reviews</Link>
              <Link href="/collections">Collections</Link>
            </>
          )}

          {isAuthed ? (
            <Link href="/account" className="nav__iconButton" aria-label="Account">
              <IconUser />
            </Link>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Sign up</Link>
            </>
          )}

          <button
            type="button"
            className="nav__iconButton"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="search-menu"
            aria-label="Search"
          >
            <IconSearch />
          </button>
        </nav>
      </div>

      {open ? (
        <div className="searchMenu" id="search-menu">
          <div className="container searchMenu__inner" ref={menuRef}>
            <form className="searchMenu__form" onSubmit={onSubmit}>
              <label className="searchMenu__label">
                <span className="searchMenu__labelText">Search</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search news, reviews, collections…" />
              </label>

              <div className="searchMenu__row">
                <label className="searchMenu__label">
                  <span className="searchMenu__labelText">Sort</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    {SORT_OPTIONS.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </label>

                <div className="searchMenu__filters" aria-label="Filters">
                  <div className="searchMenu__labelText">Filters</div>
                  <div className="chips">
                    {TYPE_OPTIONS.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        className={typesSet.has(t.key) ? 'chip chip--active' : 'chip'}
                        onClick={() => toggleType(t.key)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="searchMenu__actions">
                <button type="button" className="btn btn--secondary" onClick={onClear}>Clear</button>
                <button type="submit" className="btn btn--primary">Search</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </header>
  );
}
