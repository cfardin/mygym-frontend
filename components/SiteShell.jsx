'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight, Bell, Dumbbell, Menu, X } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import useSWR from 'swr'
import api, { getPayload } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

const links = [['Home', '/'], ['Classes', '/classes'], ['Community', '/community'], ['About', '/about']]
const notificationFetcher = (url) => api.get(url).then(getPayload)
const formatDate = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function SiteHeader() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const signOut = async () => {
    try {
      await logout()
      setOpen(false)
      toast.success('Signed out')
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Could not sign out. Please try again.')
    }
  }
  return <header className="site-header navbar"><div className="nav-inner"><Link href="/" className="brand" onClick={() => setOpen(false)}><span className="brand-mark"><Dumbbell size={18} /></span>mygym<span className="brand-period">.</span></Link><nav id="primary-navigation" className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main navigation">{links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}{user ? <><Link href="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link><button className="mobile-nav-only" type="button" onClick={signOut}>Log out</button></> : <><Link className="mobile-nav-only" href="/login" onClick={() => setOpen(false)}>Log in</Link><Link className="mobile-nav-only" href="/register" onClick={() => setOpen(false)}>Get started</Link></>}</nav><div className="nav-actions">{user ? <><HeaderNotifications /><details className="dropdown dropdown-end profile-dropdown"><summary className="user-chip"><span>{user.name || user.displayName || user.email || 'My account'}</span><span className="avatar-dot">{(user.name || user.email || 'M')[0].toUpperCase()}</span></summary><ul className="menu dropdown-content profile-menu"><li><Link href="/dashboard">Dashboard</Link></li><li><button type="button" onClick={signOut}>Log out</button></li></ul></details></> : <><Link href="/login" className="text-button">Log in</Link><Link href="/register" className="button btn button-lime button-small">Get started <ArrowUpRight size={15} /></Link></>}<button className="btn mobile-toggle" type="button" onClick={() => setOpen(!open)} aria-controls="primary-navigation" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>{open ? <X /> : <Menu />}</button></div></div></header>
}

function HeaderNotifications() {
  const { items, unread, markRead, error, isLoading } = useNotifications()
  const [open, setOpen] = useState(false)
  return <div className="notification-wrap dropdown dropdown-end"><button className="icon-button" type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}><Bell size={18} />{unread > 0 && <span className="notification-count">{unread}</span>}</button>{open && <div className="notification-popover"><div className="notification-head"><strong>Notifications</strong><button type="button" onClick={markRead} disabled={!unread}>Mark all read</button></div>{error ? <p className="error-copy" role="alert">Could not load notifications.</p> : isLoading ? <p className="muted small" aria-busy="true">Loading notifications…</p> : items.length ? items.slice(0, 6).map((item, index) => <div className="notification-item" key={item._id || item.id || index}><span className={item.read || item.status === 'read' ? 'notification-dot read' : 'notification-dot'} /><div><p>{item.message || item.text}</p><time className="muted small" dateTime={item.createdAt || undefined}>{formatDate(item.createdAt || item.date)}</time></div></div>) : <p className="muted small">You&apos;re all caught up.</p>}</div>}</div>
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-top"><Link href="/" className="brand"><span className="brand-mark"><Dumbbell size={18} /></span>mygym<span className="brand-period">.</span></Link><p>Stronger starts here. · <a href="mailto:support@mygym.com">support@mygym.com</a> · +1 (555) 123-4567</p><div className="footer-links"><Link href="/classes">Classes</Link><Link href="/community">Community</Link><Link href="/about">About</Link><a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" style={{ display: 'inline-flex', alignItems: 'center' }}><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MyGym. Move with purpose.</span><span>Built for every body.</span></div></footer>
}

export function Providers({ children }) {
  return <>{children}<Toaster position="top-right" toastOptions={{ style: { background: '#222a24', color: '#f5f7f3', border: '1px solid #303b33' } }} /></>
}

export function useNotifications() {
  const { user } = useAuth()
  const { data, error, isLoading, mutate } = useSWR(user ? '/notifications' : null, notificationFetcher, { shouldRetryOnError: false })
  const items = Array.isArray(data) ? data : data?.notifications || []
  const unread = items.filter((item) => !item.read && item.status !== 'read').length
  const markRead = async () => {
    try {
      await api.patch('/notifications/read')
      await mutate()
      toast.success('Notifications marked as read')
    } catch (requestError) {
      toast.error(requestError?.response?.data?.message || 'Could not update notifications')
    }
  }
  return { items, unread, error, isLoading, markRead }
}
