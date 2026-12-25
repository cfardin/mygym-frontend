'use client'

import { Fragment, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import useSWR from 'swr'
import toast from 'react-hot-toast'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, ArrowUpRight, BookOpen, ChevronRight, ClipboardList, Dumbbell, FileText, Heart, LayoutDashboard, Menu, MessageSquare, Plus, ShieldCheck, Users, Wallet, X } from 'lucide-react'
import api, { getErrorMessage, getPayload } from '@/lib/api'
import { uploadImage } from '@/lib/image-upload'
import { useAuth } from '@/contexts/AuthContext'
import { SiteHeader, useNotifications } from '@/src/components/SiteShell'
import ClassCard from '@/src/components/ClassCard'

const fetcher = (url) => api.get(url).then(getPayload)
const items = (data, key) => Array.isArray(data) ? data : data?.[key] || []
const idOf = (item) => item?._id || item?.id
const defaultCategories = ['Strength', 'Cardio', 'Yoga', 'HIIT', 'Pilates', 'CrossFit', 'Mobility', 'Boxing']
const mergeCategories = (list = []) => Array.from(new Set([
  ...list.map((c) => (typeof c === 'string' ? c : c?.name || c?.title)).filter(Boolean),
  ...defaultCategories,
]))
const configs = {
  'user/bookings': { title: 'My bookings', endpoint: '/bookings', key: 'bookings', icon: BookOpen },
  'user/favorites': { title: 'Favorite classes', endpoint: '/favorites', key: 'favorites', icon: Heart },
  'user/apply-trainer': { title: 'Become a trainer', endpoint: '/trainer-applications/me', key: 'applications', icon: ClipboardList, form: 'application' },
  'trainer/add-class': { title: 'Add a class', endpoint: '/categories', key: 'categories', icon: Plus, form: 'class' },
  'trainer/my-classes': { title: 'My classes', endpoint: '/my/classes', key: 'classes', icon: Dumbbell },
  'trainer/add-post': { title: 'Create a community post', endpoint: '/posts', key: 'posts', icon: Plus, form: 'post' },
  'trainer/my-posts': { title: 'My posts', endpoint: '/my/posts', key: 'posts', icon: FileText },
  'admin/users': { title: 'Manage users', endpoint: '/users', key: 'users', icon: Users },
  'admin/applications': { title: 'Trainer applications', endpoint: '/trainer-applications', key: 'applications', icon: ClipboardList },
  'admin/trainers': { title: 'Manage trainers', endpoint: '/trainers', key: 'trainers', icon: Users },
  'admin/classes': { title: 'Manage classes', endpoint: '/admin/classes', key: 'classes', icon: Dumbbell },
  'admin/add-post': { title: 'Create a community post', endpoint: '/posts', key: 'posts', icon: Plus, form: 'post' },
  'admin/posts': { title: 'Manage community posts', endpoint: '/admin/posts', key: 'posts', icon: MessageSquare },
  'admin/transactions': { title: 'Transactions', endpoint: '/transactions', key: 'transactions', icon: Wallet },
}
const roleLinks = {
  user: [['Overview', '/dashboard', LayoutDashboard], ['My bookings', '/dashboard/user/bookings', BookOpen], ['Favorites', '/dashboard/user/favorites', Heart], ['Become a trainer', '/dashboard/user/apply-trainer', ClipboardList]],
  trainer: [['Overview', '/dashboard', LayoutDashboard], ['My classes', '/dashboard/trainer/my-classes', Dumbbell], ['Add class', '/dashboard/trainer/add-class', Plus], ['My posts', '/dashboard/trainer/my-posts', FileText], ['Add post', '/dashboard/trainer/add-post', MessageSquare]],
  admin: [['Overview', '/dashboard', LayoutDashboard], ['Users', '/dashboard/admin/users', Users], ['Applications', '/dashboard/admin/applications', ClipboardList], ['Trainers', '/dashboard/admin/trainers', Users], ['Classes', '/dashboard/admin/classes', Dumbbell], ['Posts', '/dashboard/admin/posts', MessageSquare], ['Add post', '/dashboard/admin/add-post', Plus], ['Transactions', '/dashboard/admin/transactions', Wallet]],
}
const roleTitle = (role) => role === 'admin' ? 'Admin dashboard' : role === 'trainer' ? 'Trainer dashboard' : 'Member dashboard'

export default function DashboardApp() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, role, loading, logout, accessError } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const normalizedRole = ['user', 'trainer', 'admin'].includes(role) ? role : 'user'
  const tail = pathname.replace(/^\/dashboard\/?/, '').replace(/\/$/, '')
  const config = configs[tail]
  const rolePrefix = tail.split('/')[0]
  const forbidden = rolePrefix === 'admin' ? normalizedRole !== 'admin' : rolePrefix === 'trainer' ? !['trainer', 'admin'].includes(normalizedRole) : false
  const { data, error, isLoading, mutate } = useSWR(!loading && user && config ? config.endpoint : null, fetcher, { shouldRetryOnError: false })
  const statsEndpoint = normalizedRole === 'admin' ? '/stats/admin' : normalizedRole === 'trainer' ? '/stats/trainer' : '/stats/user'
  const stats = useSWR(!loading && user && !config && !tail ? statsEndpoint : null, fetcher, { shouldRetryOnError: false })
  const rows = items(data, config?.key)
  const allowedLinks = roleLinks[normalizedRole]
  const title = config?.title || roleTitle(normalizedRole)
  const action = async (method, url, body, message) => {
    try { await api[method](url, body); toast.success(message); await mutate(); return true }
    catch (requestError) { toast.error(getErrorMessage(requestError)); return false }
  }
  const signOut = async () => {
    try { await logout(); router.push('/') }
    catch (requestError) { toast.error(getErrorMessage(requestError)) }
  }

  if (loading) return <><SiteHeader /><main className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Checking your account…</main></>
  if (!user) return <><SiteHeader /><main className="page-content"><div className={accessError ? 'error-state' : 'empty-state'} role={accessError ? 'alert' : undefined}><ShieldCheck className="empty-icon" /><h2>{accessError ? 'Account access restricted' : 'Log in to your dashboard'}</h2><p>{accessError || 'Bookings, saved classes, and management tools are only available to signed-in members.'}</p>{!accessError && <Link className="btn button button-lime" href="/login">Go to log in</Link>}</div></main></>
  if (tail && !config) return <><SiteHeader /><main className="page-content"><div className="empty-state"><h2>Dashboard page not found</h2><p>This dashboard destination isn&apos;t available.</p><Link href="/dashboard" className="inline-link">Back to your dashboard <ChevronRight size={14} /></Link></div></main></>
  if (forbidden) return <><SiteHeader /><main className="page-content"><div className="error-state" role="alert"><h2>Access restricted</h2><p>Your account does not have permission to open this area.</p><Link href="/dashboard" className="inline-link">Back to your dashboard <ChevronRight size={14} /></Link></div></main></>

  return <><SiteHeader /><div className={sidebarOpen ? 'dashboard-shell sidebar-open' : 'dashboard-shell'}><aside className="dashboard-sidebar" aria-label={`${roleTitle(normalizedRole)} navigation`}><p className="sidebar-label">{roleTitle(normalizedRole)}</p>{allowedLinks.map(([label, href, Icon]) => <Link onClick={() => setSidebarOpen(false)} className={pathname === href ? 'sidebar-link active' : 'sidebar-link'} href={href} key={href}><Icon size={16} />{label}</Link>)}<div className="divider" /><Link href="/" className="sidebar-link"><ArrowUpRight size={16} />Back to MyGym</Link><button type="button" className="sidebar-link" onClick={signOut}>Log out</button></aside><main className="dashboard-main"><div className="dashboard-topbar"><div className="dashboard-top-left"><button type="button" className="mobile-sidebar-toggle" aria-label={sidebarOpen ? 'Close dashboard menu' : 'Open dashboard menu'} aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <X size={17} /> : <Menu size={17} />}</button><div className="dashboard-titlebar"><h1>{title}</h1><p>{user.name || user.displayName || user.email}</p></div></div><div className="nav-actions"><DashboardNotifications /><span className="avatar-dot" aria-label={`Signed in as ${user.name || user.email}`}>{(user.name || user.email || 'M')[0].toUpperCase()}</span></div></div><div className="dashboard-content"><div className="dashboard-toolbar"><div><p className="eyebrow">MYGYM / {normalizedRole.toUpperCase()}</p><h2>{config ? title : `Welcome back${user.name ? `, ${user.name.split(' ')[0]}` : ''}`}</h2></div>{config?.form && <span className="status-badge">{normalizedRole} tools</span>}</div>{config?.endpoint === '/my/posts' && <p className="disabled-note" role="status">You can view or remove your posts. The supplied API does not include a post-update endpoint, so editing is unavailable.</p>}{config ? config.form ? <DashboardForm type={config.form} onCreated={mutate} /> : error && !(config.endpoint === '/trainer-applications/me' && error.response?.status === 404) ? <div className="error-state" role="alert">{getErrorMessage(error)} <button type="button" className="btn button button-outline button-small" onClick={() => mutate()}>Retry</button></div> : isLoading ? <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Loading {title.toLowerCase()}…</div> : config.endpoint === '/trainer-applications/me' ? <ApplicationPanel data={data} /> : config.endpoint === '/favorites' ? <FavoriteClasses rows={rows} onRemove={async (classId) => { try { await api.delete(`/favorites/class/${classId}`); toast.success('Favorite removed'); await mutate() } catch (requestError) { toast.error(getErrorMessage(requestError)) } }} /> : <DashboardListing config={config} rows={rows} role={normalizedRole} action={action} /> : <Overview role={normalizedRole} data={stats.data} error={stats.error} loading={stats.isLoading} user={user} notices={[]} />}</div></main></div></>
}

function DashboardNotifications() {
  const [open, setOpen] = useState(false)
  const { items: notices, unread, error, markRead } = useNotifications()
  return <div className="notification-wrap"><button type="button" className="icon-button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}><Activity size={17} />{unread > 0 && <span className="notification-count">{unread}</span>}</button>{open && <div className="notification-popover"><div className="notification-head"><strong>Notifications</strong><button type="button" onClick={markRead} disabled={!unread}>Mark all read</button></div>{error ? <p className="error-copy" role="alert">Could not load notifications.</p> : notices.length ? notices.slice(0, 6).map((notice, index) => <div className="notification-item" key={notice._id || notice.id || index}><span className={notice.read || notice.status === 'read' ? 'notification-dot read' : 'notification-dot'} /><div><p>{notice.message || notice.text}</p><time className="muted small">{notice.createdAt ? new Date(notice.createdAt).toLocaleDateString() : ''}</time></div></div>) : <p className="muted small">You&apos;re all caught up.</p>}</div>}</div>
}

function Overview({ role, data, error, loading, user, notices }) {
  if (loading) return <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Loading your dashboard…</div>
  if (error) return <div className="error-state" role="alert">{getErrorMessage(error)}</div>
  const source = data?.stats || data?.data || data || {}
  const profile = source.profile || source.user || user
  const pairs = role === 'admin' ? [['Total users', source.totalUsers ?? source.usersCount], ['Total classes', source.totalClasses ?? source.classesCount], ['Bookings', source.totalBookings ?? source.bookingsCount], ['Revenue', source.totalRevenue == null ? undefined : `$${source.totalRevenue}`]] : role === 'trainer' ? [['My classes', source.totalClasses ?? source.classesCount], ['Students', source.totalStudents ?? source.studentsCount], ['Profile', profile.name || profile.displayName || 'Trainer'], ['Status', source.status || profile.status]] : [['Booked classes', source.totalBookings ?? source.totalBookedClasses], ['Favorites', source.totalFavorites ?? source.favoriteClasses], ['Account status', source.status || profile.status], ['Trainer application', source.applicationStatus || source.trainerApplication?.status]]
  const charts = role === 'admin' ? [['Classes by category', source.classesByCategory, 'category', 'count'], ['Revenue over time', source.revenueOverTime, 'month', 'revenue']] : [['Your activity', source.activity || source.chartData, 'date', 'count']]
  const stats = pairs.filter(([, value]) => value !== undefined && value !== null)
  return <><div className="stat-grid">{stats.length ? stats.map(([label, value]) => <div className="stat-card" key={label}><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-caption">Live from your MyGym account</div></div>) : <div className="empty-state" style={{ gridColumn: '1 / -1' }}><Activity className="empty-icon" /><h3>Your dashboard is ready</h3><p>There is no overview data yet.</p></div>}</div><div className="dashboard-grid">{charts.map(([title, chartData, xKey, yKey]) => <section className="dashboard-card" key={title}><h3>{title}</h3>{Array.isArray(chartData) && chartData.length ? <div style={{ width: '100%', height: 210 }}><ResponsiveContainer><BarChart data={chartData}><CartesianGrid stroke="#303b33" vertical={false} /><XAxis dataKey={xKey} stroke="#a5aea7" /><YAxis stroke="#a5aea7" /><Tooltip contentStyle={{ background: '#222a24', border: '1px solid #303b33', borderRadius: 8, color: '#f5f7f3' }} /><Bar dataKey={yKey} fill="#b7f34a" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="chart-placeholder">No chart data is available yet.</div>}</section>)}<section className="dashboard-card"><h3>Profile & updates</h3><div className="profile-summary">{(profile.profileImage || profile.avatar || profile.avatarUrl) && <img src={profile.profileImage || profile.avatar || profile.avatarUrl} alt={`${profile.name || 'Member'} profile`} />}<div><strong>{profile.name || profile.displayName || profile.email || 'MyGym member'}</strong><p className="muted small">{profile.email || role}</p></div></div><p className="muted small" role="status">Profile editing is unavailable because the supplied API does not include a self-profile update route.</p><div className="divider" />{notices?.length ? notices.slice(0, 4).map((notice, index) => <p className="small" key={notice._id || notice.id || index}>{notice.message || notice.text}</p>) : <p className="muted small">No new notifications.</p>}{role === 'user' && <Link href="/dashboard/user/bookings" className="inline-link">See your bookings <ArrowUpRight size={15} /></Link>}</section></div></>
}

function ApplicationPanel({ data }) {
  const application = data?.application || data?.data || data
  const status = application?.status || application?.application?.status
  if (!application || application?.message === 'No application found') return <DashboardForm type="application" />
  return <section className="dashboard-card"><p className="eyebrow">TRAINER APPLICATION</p><h3>Application status</h3><span className={`badge status-badge ${status === 'rejected' ? 'rejected' : status === 'pending' ? 'pending' : ''}`}>{status || 'Pending'}</span><p className="muted">{application.feedback || application.adminFeedback || 'Your application is with the MyGym team.'}</p><p className="small muted">Specialty: {application.specialty || '—'} · Experience: {application.experience ?? '—'} years</p></section>
}

function DashboardForm({ type, onCreated }) {
  const formRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const { data: categoryData, error: categoryError, isLoading: categoryLoading, mutate: retryCategories } = useSWR(type === 'class' ? '/categories' : null, fetcher, { shouldRetryOnError: false })
  const categories = mergeCategories(items(categoryData, 'categories'))
  const title = type === 'class' ? 'Class details' : type === 'post' ? 'Post details' : 'Your experience'
  const submit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    setBusy(true)
    try {
      let body
      if (type === 'application') body = { experience: Number(fields.get('experience')), specialty: String(fields.get('specialty')).trim() }
      if (type === 'class') body = { name: String(fields.get('name')).trim(), category: fields.get('category'), difficulty: fields.get('difficulty'), duration: Number(fields.get('duration')), schedule: String(fields.get('schedule')).trim(), price: Number(fields.get('price')), description: String(fields.get('description')).trim(), image: await uploadImage(imageFile) }
      if (type === 'post') body = { title: String(fields.get('title')).trim(), description: String(fields.get('description')).trim(), image: await uploadImage(imageFile) }
      await api.post(type === 'application' ? '/trainer-applications' : type === 'class' ? '/classes' : '/posts', body)
      toast.success(type === 'application' ? 'Application submitted' : type === 'class' ? 'Class submitted for review' : 'Post published')
      form.reset(); setImageFile(null); setPreview(''); await onCreated?.()
    } catch (requestError) { toast.error(getErrorMessage(requestError)) }
    finally { setBusy(false) }
  }
  const onFile = (event) => {
    const file = event.target.files?.[0] || null
    setImageFile(file)
    setPreview(file ? URL.createObjectURL(file) : '')
  }
  const classReady = type !== 'class' || !categoryLoading
  return <form ref={formRef} className="form-card form-stack" onSubmit={submit}><h2>{title}</h2>{type === 'application' ? <><label className="form-label">Years of experience<input className="input input-bordered field" name="experience" type="number" min="0" max="60" required /></label><label className="form-label">Specialty<input className="input input-bordered field" name="specialty" required maxLength={80} placeholder="e.g. Strength training" /></label></> : type === 'class' ? <><label className="form-label">Class name<input className="input input-bordered field" name="name" required maxLength={100} /></label><label className="form-label">Category<select className="select select-bordered select-field" name="category" required disabled={!classReady}><option value="">{categoryLoading ? 'Loading categories…' : 'Choose a category'}</option>{categories.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>{categoryError && <div className="error-state" role="alert">Could not load custom categories from server ({getErrorMessage(categoryError)}). Default categories are available above. <button type="button" className="btn button button-outline button-small" onClick={() => retryCategories()}>Retry</button></div>}<label className="form-label">Difficulty<select className="select select-bordered select-field" name="difficulty" required><option value="">Choose difficulty</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All levels</option></select></label><div className="form-grid"><label className="form-label">Duration (minutes)<input className="input input-bordered field" name="duration" type="number" min="1" max="600" required /></label><label className="form-label">Price<input className="input input-bordered field" name="price" type="number" min="0" step="0.01" required /></label></div><label className="form-label">Schedule<input className="input input-bordered field" name="schedule" required maxLength={160} placeholder="e.g. Tuesdays at 6 PM" /></label><label className="form-label">Description<textarea className="textarea textarea-bordered textarea-field" name="description" required maxLength={5000} /></label></> : <><label className="form-label">Post title<input className="input input-bordered field" name="title" required maxLength={140} /></label><label className="form-label">Description<textarea className="textarea textarea-bordered textarea-field" name="description" required maxLength={5000} /></label></>}{type !== 'application' && <label className="form-label">Cover image<input className="file-input file-input-bordered field" type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} required />{preview && <img className="image-preview" src={preview} alt="Selected image preview" />}<span className="muted small">PNG, JPG, or WebP · max 5 MB</span></label>}<button type="submit" className="btn button button-lime" disabled={busy || !classReady}>{busy ? 'Saving…' : type === 'application' ? 'Submit application' : type === 'class' ? 'Submit class for review' : 'Publish post'}</button></form>
}

function FavoriteClasses({ rows, onRemove }) {
  if (!rows.length) return <div className="empty-state"><Heart className="empty-icon" /><h3>No saved classes yet</h3><p>Save classes you like and they&apos;ll appear here.</p><Link href="/classes" className="btn button button-lime">Browse classes</Link></div>
  return <div className="class-grid">{rows.map((favorite) => { const item = favorite.class || favorite.classInfo || favorite; const classId = idOf(item) || favorite.classId; return <div className="favorite-card-wrap" key={idOf(favorite) || classId}><ClassCard item={item} /><button type="button" className="btn button button-outline button-small" disabled={!classId} onClick={() => onRemove(classId)}>Remove favorite</button></div> })}</div>
}

function DashboardListing({ config, rows, action }) {
  const [expanded, setExpanded] = useState(null)
  const [students, setStudents] = useState([])
  const [busy, setBusy] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [feedbackApplication, setFeedbackApplication] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [deleteCandidate, setDeleteCandidate] = useState(null)
  const { data: categoryData, error: categoryError, isLoading: categoryLoading } = useSWR(config.endpoint === '/my/classes' ? '/categories' : null, fetcher, { shouldRetryOnError: false })
  const categoryOptions = mergeCategories(items(categoryData, 'categories'))
  const columns = config.endpoint === '/bookings' ? ['Class', 'Trainer', 'Price', 'Booking date', 'Transaction'] : config.endpoint === '/users' ? ['Profile image', 'Name', 'Email', 'Role', 'Status', 'Actions'] : config.endpoint.includes('applications') ? ['Applicant', 'Email', 'Experience', 'Specialty', 'Application date', 'Status', 'Actions'] : config.endpoint === '/trainers' ? ['Trainer', 'Email', 'Specialty', 'Actions'] : config.endpoint === '/transactions' ? ['User', 'Class', 'Amount', 'Date', 'Transaction ID'] : config.endpoint.includes('classes') ? ['Class', 'Category', 'Duration', 'Price', 'Bookings', 'Status', 'Actions'] : ['Title', 'Author', 'Date', 'Actions']

  const saveFeedback = async () => {
    if (!feedbackApplication) return
    const appId = idOf(feedbackApplication)
    if (await action('patch', `/trainer-applications/reject/${encodeURIComponent(appId)}`, { feedback: feedback.trim() }, 'Application rejected')) { setFeedbackApplication(null); setFeedback('') }
  }
  const saveClass = async (event) => {
    event.preventDefault()
    if (!editingClass) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    try {
      const image = form.get('image')
      const body = { name: String(form.get('name')).trim(), category: form.get('category'), difficulty: form.get('difficulty'), duration: Number(form.get('duration')), schedule: String(form.get('schedule')).trim(), price: Number(form.get('price')), description: String(form.get('description')).trim() }
      if (image?.size) body.image = await uploadImage(image)
      if (await action('patch', `/classes/${encodeURIComponent(idOf(editingClass))}`, body, 'Class updated')) setEditingClass(null)
    } finally { setBusy(false) }
  }
  const getActions = (row) => {
    const id = encodeURIComponent(idOf(row))
    const status = row.status || row.applicationStatus || ''
    if (config.endpoint === '/users') return <div className="table-actions"><button type="button" onClick={() => action('patch', `/users/status/${id}`, { status: status === 'blocked' ? 'active' : 'blocked' }, status === 'blocked' ? 'User unblocked' : 'User blocked')}>{status === 'blocked' ? 'Unblock' : 'Block'}</button>{row.role !== 'admin' && <button type="button" onClick={() => action('patch', `/users/make-admin/${id}`, {}, 'Admin role granted')}>Make admin</button>}</div>
    if (config.endpoint.includes('applications')) return <div className="table-actions"><button type="button" onClick={() => action('patch', `/trainer-applications/approve/${id}`, {}, 'Application approved')}>Approve</button><button type="button" onClick={() => { setFeedbackApplication(row); setFeedback('') }}>Reject</button></div>
    if (config.endpoint === '/trainers') return <div className="table-actions"><button type="button" onClick={() => action('patch', `/trainers/demote/${id}`, {}, 'Trainer demoted')}>Demote</button></div>
    if (config.endpoint === '/admin/classes') return <div className="table-actions"><button type="button" onClick={() => action('patch', `/admin/classes/status/${id}`, { status: status === 'approved' ? 'rejected' : 'approved' }, status === 'approved' ? 'Class rejected' : 'Class approved')}>{status === 'approved' ? 'Reject' : 'Approve'}</button><button type="button" onClick={() => setDeleteCandidate({ url: `/admin/classes/${id}`, label: 'Delete this class?' })}>Delete</button></div>
    if (config.endpoint === '/my/classes') return <div className="table-actions"><button type="button" onClick={() => setEditingClass(row)}>Edit</button><button type="button" onClick={() => setDeleteCandidate({ url: `/classes/${id}`, label: 'Delete this class?' })}>Delete</button><button type="button" onClick={async () => { setBusy(true); try { const response = await api.get(`/classes/${id}/students`); setStudents(items(getPayload(response), 'students')); setExpanded(expanded === id ? null : id) } catch (requestError) { toast.error(getErrorMessage(requestError)) } finally { setBusy(false) } }} disabled={busy}>Students</button></div>
    if (config.endpoint.includes('posts')) return <div className="table-actions"><Link href={`/community/${id}`}>View</Link><button type="button" onClick={() => setDeleteCandidate({ url: `/posts/${id}`, label: 'Delete this community post?' })}>Delete</button></div>
    return <span className="muted">—</span>
  }
  const rowValue = (row, column) => {
    const classItem = row.class || row.classInfo || row
    if (column === 'Class') {
      const classId = idOf(classItem) || row.classId
      const image = classItem.image || classItem.imageUrl
      return <div className="table-primary">{image ? <img className="table-image" src={image} alt="" /> : <span className="image-placeholder">No image</span>}{classId ? <Link href={`/classes/${encodeURIComponent(classId)}`}>{classItem.name || row.className || classItem.title || 'Class details'}</Link> : <span>{classItem.name || row.className || classItem.title || 'Class'}</span>}</div>
    }
    if (column === 'Trainer') return row.trainer?.name || row.trainerName || row.class?.trainer?.name || '—'
    if (column === 'Profile image') return row.profileImage || row.avatar || row.avatarUrl ? <img className="avatar-image" src={row.profileImage || row.avatar || row.avatarUrl} alt={`${row.name || 'Member'} profile`} /> : <span className="muted">Not provided</span>
    if (column === 'Price') return `$${row.price ?? row.class?.price ?? '—'}`
    if (['Booking date', 'Date', 'Application date'].includes(column)) return row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '—'
    if (column === 'Transaction') return row.transactionId || row.transaction?.transactionId || '—'
    if (column === 'Name') return row.name || row.displayName || '—'
    if (column === 'Email') return row.email || row.user?.email || row.applicant?.email || '—'
    if (column === 'User') return row.user?.name || row.user?.email || row.email || '—'
    if (column === 'Role') return row.role || '—'
    if (column === 'Status') return <span className={`badge status-badge ${row.status === 'pending' ? 'pending' : row.status === 'blocked' || row.status === 'rejected' ? 'blocked' : ''}`}>{row.status || row.applicationStatus || 'Not set'}</span>
    if (column === 'Category' || column === 'Specialty') return row.category || row.specialty || '—'
    if (column === 'Experience') return `${row.experience ?? '—'} yrs`
    if (column === 'Applicant') return row.user?.name || row.applicant?.name || row.name || 'Member'
    if (column === 'Duration') return row.duration ? `${row.duration} min` : '—'
    if (column === 'Bookings') return row.bookingCount ?? row.bookingsCount ?? '—'
    if (column === 'Amount') return `$${row.amount ?? row.price ?? '—'}`
    if (column === 'Transaction ID') return row.transactionId || idOf(row) || '—'
    if (column === 'Title') return row.title || row.name || '—'
    if (column === 'Author') return row.author?.name || row.authorName || row.user?.name || '—'
    if (column === 'Actions') return getActions(row)
    return '—'
  }
  if (!rows.length) return <div className="empty-state"><config.icon className="empty-icon" /><h3>Nothing here yet</h3><p>New items will show here when they become available.</p>{config.endpoint === '/my/classes' && <Link href="/dashboard/trainer/add-class" className="btn button button-lime">Add a class</Link>}</div>
  return <><div className="table-wrap"><table className="table data-table"><thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{rows.map((row, index) => { const rawId = idOf(row); const id = rawId ? encodeURIComponent(rawId) : `row-${index}`; return <Fragment key={id}><tr>{columns.map((column) => <td key={column}>{rowValue(row, column)}</td>)}</tr>{expanded === id && <tr><td colSpan={columns.length}><strong>Students</strong><p>{students.length ? students.map((student) => student.userName || student.name || student.userEmail || student.email).filter(Boolean).join(', ') : 'No students have booked this class yet.'}</p></td></tr>}</Fragment> })}</tbody></table></div>
   {editingClass && <div className="modal-scrim" role="dialog" aria-modal="true" aria-labelledby="edit-class-title"><form className="modal-box form-stack" onSubmit={saveClass}><p className="eyebrow">CLASS MANAGEMENT</p><h2 id="edit-class-title">Edit class</h2><label className="form-label">Class name<input className="input input-bordered field" name="name" defaultValue={editingClass.name || editingClass.title || ''} required maxLength={100} /></label><label className="form-label">Category<select className="select select-bordered select-field" name="category" defaultValue={editingClass.category || ''} required disabled={categoryLoading}><option value="">{categoryLoading ? 'Loading categories…' : 'Choose a category'}</option>{categoryOptions.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>{categoryError && <p className="error-copy" role="alert">Could not load custom categories; using default categories.</p>}<label className="form-label">Difficulty<input className="input input-bordered field" name="difficulty" defaultValue={editingClass.difficulty || ''} required maxLength={60} /></label><div className="form-grid"><label className="form-label">Duration (minutes)<input className="input input-bordered field" name="duration" type="number" min="1" max="600" defaultValue={editingClass.duration || ''} required /></label><label className="form-label">Price<input className="input input-bordered field" name="price" type="number" min="0" step="0.01" defaultValue={editingClass.price ?? ''} required /></label></div><label className="form-label">Schedule<input className="input input-bordered field" name="schedule" defaultValue={editingClass.schedule || ''} maxLength={160} required /></label><label className="form-label">Description<textarea className="textarea textarea-bordered textarea-field" name="description" defaultValue={editingClass.description || ''} maxLength={5000} required /></label><label className="form-label">Replace image (optional)<input className="file-input file-input-bordered field" type="file" name="image" accept="image/png,image/jpeg,image/webp" /><span className="muted small">PNG, JPG, or WebP · max 5 MB</span></label><div className="modal-actions"><button type="button" className="btn button button-outline" onClick={() => setEditingClass(null)}>Cancel</button><button type="submit" className="btn button button-lime" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div></form></div>}
   {feedbackApplication && <div className="modal-scrim" role="dialog" aria-modal="true" aria-labelledby="reject-title"><div className="modal-box"><p className="eyebrow">TRAINER APPLICATION</p><h2 id="reject-title">Reject this application?</h2><label className="form-label">Feedback (optional)<textarea className="textarea textarea-bordered textarea-field" value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={1000} /></label><div className="modal-actions"><button type="button" className="btn button button-outline" onClick={() => setFeedbackApplication(null)}>Cancel</button><button type="button" className="btn button button-lime" onClick={saveFeedback}>Reject application</button></div></div></div>}
   {deleteCandidate && <div className="modal-scrim" role="alertdialog" aria-modal="true" aria-labelledby="confirm-action-title"><div className="modal-box"><p className="eyebrow">CONFIRM ACTION</p><h2 id="confirm-action-title">{deleteCandidate.label}</h2><p>This action cannot be undone.</p><div className="modal-actions"><button type="button" className="btn button button-outline" onClick={() => setDeleteCandidate(null)}>Cancel</button><button type="button" className="btn button button-lime" onClick={async () => { if (await action('delete', deleteCandidate.url, undefined, 'Item deleted')) setDeleteCandidate(null) }}>Confirm delete</button></div></div></div>}
  </>
}
