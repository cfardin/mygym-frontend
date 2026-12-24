import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page-content">
      <section className="empty-state">
        <svg width="120" height="80" viewBox="0 0 120 80" fill="none" aria-hidden="true" style={{ margin: '0 auto 14px' }}>
          <rect x="10" y="34" width="100" height="12" rx="6" fill="#303b33" />
          <rect x="18" y="16" width="14" height="48" rx="5" fill="#b7f34a" />
          <rect x="88" y="16" width="14" height="48" rx="5" fill="#b7f34a" />
          <rect x="6" y="24" width="10" height="32" rx="4" fill="#222a24" stroke="#b7f34a" strokeWidth="2" />
          <rect x="104" y="24" width="10" height="32" rx="4" fill="#222a24" stroke="#b7f34a" strokeWidth="2" />
        </svg>
        <p className="eyebrow">404 · NOT FOUND</p>
        <h1>This page isn&apos;t here.</h1>
        <p>Try a class, visit the community, or head back to MyGym.</p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link className="button btn button-lime" href="/">Back home</Link>
          <Link className="button btn button-outline" href="/classes">Browse classes</Link>
        </div>
      </section>
    </main>
  )
}
