'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import useSWR from 'swr'
import toast from 'react-hot-toast'
import { ArrowLeft, ArrowRight, ArrowUpRight, Heart, HeartPulse, MessageCircle, ThumbsDown, ThumbsUp, Users } from 'lucide-react'
import api, { getErrorMessage, getPayload } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { SiteFooter, SiteHeader } from '@/src/components/SiteShell'
import ClassCard from '@/src/components/ClassCard'
import PostCard from '@/src/components/PostCard'

const fetcher = (url) => api.get(url).then(getPayload)
const listOf = (data, key) => Array.isArray(data) ? data : data?.[key] || []
const values = (data) => data?.data || data

function PublicFrame({ eyebrow, title, description, children }) { return <><SiteHeader /><main><section className="page-top"><div className="page-top-inner"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p>{description}</p>}</div></section>{children}</main><SiteFooter /></> }

export function ClassesPage() {
 return <Suspense fallback={<div className="loading-state">Loading classes…</div>}><ClassesContent /></Suspense>
}
function ClassesContent() {
 const params = useSearchParams(); const router = useRouter(); const [search, setSearch] = useState(params.get('search') || '')
 const category = params.get('category') || ''; const page = Number(params.get('page') || 1)
 const query = new URLSearchParams({ page: String(page), limit: '8' }); if (search) query.set('search', search); if (category) query.set('category', category)
 const { data, error, isLoading, mutate } = useSWR(`/classes?${query}`, fetcher, { shouldRetryOnError: false })
 const { data: categoryData, error: categoryError, isLoading: categoriesLoading, mutate: mutateCategories } = useSWR('/categories', fetcher, { shouldRetryOnError: false })
 const classes = listOf(data, 'classes'); const categories = listOf(categoryData, 'categories'); const totalPages = data?.totalPages || data?.pagination?.totalPages || 1
 const update = (key, value) => { const next = new URLSearchParams(params.toString()); value ? next.set(key, value) : next.delete(key); next.set('page', '1'); router.push(`/classes?${next}`) }
 return <PublicFrame eyebrow="FIND YOUR FIT" title="Classes for every kind of strong." description="Explore approved sessions led by experienced trainers. Find a class that meets you where you are."><div className="page-content"><div className="filter-row"><input className="input input-bordered field" type="search" value={search} placeholder="Search classes" aria-label="Search classes" onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) update('search', search) }} /><select className="select select-bordered select-field" aria-label="Filter by category" value={category} onChange={(e) => update('category', e.target.value)} disabled={categoriesLoading || Boolean(categoryError)}><option value="">All categories</option>{categories.map((c) => { const name = typeof c === 'string' ? c : c.name || c.title; return <option key={name} value={name}>{name}</option> })}</select><button type="button" className="btn button button-lime button-small" onClick={() => update('search', search)}>Search</button></div>{categoryError && <div className="error-state" role="alert">Categories could not load: {getErrorMessage(categoryError)} <button type="button" className="btn button button-outline button-small" onClick={() => mutateCategories()}>Retry categories</button></div>}{isLoading ? <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Loading classes…</div> : error ? <div className="error-state" role="alert">{getErrorMessage(error)} <button type="button" className="btn button button-outline button-small" onClick={() => mutate()}>Try again</button></div> : classes.length ? <><div className="class-grid">{classes.map((item) => <ClassCard item={item} key={item._id || item.id} />)}</div><div className="pagination">{page <= 1 ? <button type="button" disabled>Previous</button> : <button type="button" onClick={() => update('page', String(page - 1))}>Previous</button>}<span className="current">{page}</span><span>of {totalPages}</span>{page >= totalPages ? <button type="button" disabled>Next</button> : <button type="button" onClick={() => update('page', String(page + 1))}>Next</button>}</div></> : <div className="empty-state"><HeartPulse className="empty-icon" /><h3>No classes found</h3><p>Try a different search or check back as new classes are added.</p></div>}</div></PublicFrame>
}

export function ClassDetailPage() {
 const { id } = useParams()
 const router = useRouter()
 const { user, loading: authLoading } = useAuth()
 const [confirm, setConfirm] = useState(false)
 const [busy, setBusy] = useState(false)
 const { data, error, isLoading, mutate } = useSWR(!authLoading && user && id ? `/classes/${encodeURIComponent(id)}` : null, fetcher, { shouldRetryOnError: false })
 const { data: bookedData, error: bookingStatusError, isLoading: bookingStatusLoading, mutate: mutateBooked } = useSWR(!authLoading && user && id ? `/bookings/check/${encodeURIComponent(id)}` : null, fetcher, { shouldRetryOnError: false })
 const { data: favoriteData, error: favoriteStatusError, isLoading: favoriteStatusLoading, mutate: mutateFavorite } = useSWR(!authLoading && user && id ? `/favorites/check/${encodeURIComponent(id)}` : null, fetcher, { shouldRetryOnError: false })
 const item = data?.class || data?.item || values(data)
 const booked = Boolean(bookedData?.booked || bookedData?.isBooked || bookedData?.booking || bookedData === true)
 const favorite = Boolean(favoriteData?.favorite || favoriteData?.isFavorite || favoriteData?.exists || favoriteData === true)

 useEffect(() => {
  if (!authLoading && !user && id) {
   router.replace(`/login?redirect=${encodeURIComponent(`/classes/${id}`)}`)
  }
 }, [authLoading, user, id, router])

 const book = async () => {
  setBusy(true)
  try {
   await api.post('/bookings', { classId: id })
   toast.success('Your class is booked!')
   setConfirm(false)
   await Promise.all([mutateBooked(), mutate()])
  } catch (e) {
   toast.error(getErrorMessage(e))
  } finally {
   setBusy(false)
  }
 }

 const toggleFavorite = async () => {
  if (!user) {
   toast.error('Log in to save favorite classes')
   return
  }
  setBusy(true)
  try {
   if (favorite) await api.delete(`/favorites/class/${encodeURIComponent(id)}`)
   else await api.post('/favorites', { classId: id })
   await mutateFavorite()
   toast.success(favorite ? 'Removed from favorites' : 'Added to favorites')
  } catch (e) {
   toast.error(getErrorMessage(e))
  } finally {
   setBusy(false)
  }
 }

 const handleBookClick = () => {
  if (!user) {
   toast.error('Log in to book a class')
   return
  }
  if (booked) {
   toast.error('You have already booked this class')
   return
  }
  setConfirm(true)
 }

 return (
  <PublicFrame eyebrow="CLASS DETAILS" title={authLoading || isLoading ? 'Loading class…' : item?.name || item?.title || 'Class details'} description={item?.category || 'Meet your next training session.'}>
   <div className="page-content">
    {authLoading || !user ? (
     <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Checking your session…</div>
    ) : error ? (
     <div className="error-state" role="alert">{getErrorMessage(error)} <button type="button" className="btn button button-outline button-small" onClick={() => mutate()}>Try again</button></div>
    ) : isLoading ? (
     <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Loading class details…</div>
    ) : item ? (
     <div className="detail-layout">
      <div>
       <img className="detail-image" src={item.image || item.imageUrl || '/mygym-hero.png'} alt={item.name || 'Fitness class'} />
       {item.description && <p className="detail-description">{item.description}</p>}
      </div>
      <aside className="detail-panel booking-card">
       <p className="eyebrow">LED BY {item.trainer?.name || item.trainerName || 'MYGYM TRAINER'}</p>
       <h2>{item.name || item.title}</h2>
       <div className="detail-meta">
        <span>{item.category || 'Category not listed'}</span>
        <span>{item.duration ? `${item.duration} min` : 'Duration not listed'}</span>
        <span>{item.difficulty || 'Difficulty not listed'}</span>
       </div>
       <p className="muted small">{item.schedule || item.date || 'Schedule not listed'}</p>
       <div className="divider" />
       <div className="class-title-row"><span>Class price</span><strong className="class-price">${item.price ?? '—'}</strong></div>
       <p className="muted small">{item.bookingCount ?? item.bookingsCount ?? 0} bookings</p>
       {bookingStatusError && <p className="error-copy" role="alert">Booking status is unavailable: {getErrorMessage(bookingStatusError)}</p>}
       {favoriteStatusError && <p className="error-copy" role="alert">Favorite status is unavailable: {getErrorMessage(favoriteStatusError)}</p>}
       <button
        type="button"
        className={`btn button ${booked ? 'button-outline' : 'button-lime'}`}
        disabled={busy || bookingStatusLoading || Boolean(bookingStatusError)}
        onClick={handleBookClick}
       >
        {bookingStatusLoading ? 'Checking booking…' : booked ? 'Already booked' : 'Book this class'}
       </button>
       <button
        type="button"
        className="btn button button-outline"
        disabled={busy || favoriteStatusLoading || Boolean(favoriteStatusError)}
        onClick={toggleFavorite}
       >
        <Heart size={16} fill={favorite ? 'currentColor' : 'none'} />
        {favoriteStatusLoading ? 'Checking saved class…' : favorite ? 'Saved to favorites' : 'Save class'}
       </button>
      </aside>
     </div>
    ) : (
     <div className="empty-state"><h3>Class not found</h3><Link href="/classes" className="inline-link">Back to classes</Link></div>
    )}
    {confirm && (
     <div className="modal-scrim" role="dialog" aria-modal="true" aria-labelledby="booking-title">
      <div className="modal-box">
       <p className="eyebrow">BOOKING CONFIRMATION</p>
       <h3 id="booking-title">Confirm your booking</h3>
       <p>Are you sure you want to book <strong>{item?.name || item?.title}</strong> for <strong>${item?.price ?? '—'}</strong>?</p>
       <div className="modal-actions">
        <button type="button" className="btn button button-outline" disabled={busy} onClick={() => setConfirm(false)}>Cancel</button>
        <button type="button" className="btn button button-lime" disabled={busy} onClick={book}>{busy ? 'Booking…' : 'Yes, book class'}</button>
       </div>
      </div>
      <button type="button" aria-label="Close confirmation" className="modal-backdrop" onClick={() => !busy && setConfirm(false)} />
     </div>
    )}
   </div>
  </PublicFrame>
 )
}

export function CommunityPage() {
 return <Suspense fallback={<div className="loading-state">Loading community…</div>}><CommunityContent /></Suspense>
}
function CommunityContent() {
 const params = useSearchParams(); const page = Number(params.get('page') || 1); const { data, error, isLoading, mutate } = useSWR(`/posts?page=${page}&limit=6`, fetcher, { shouldRetryOnError: false }); const posts = listOf(data, 'posts'); const totalPages = data?.totalPages || data?.pagination?.totalPages || 1
 return <PublicFrame eyebrow="MYGYM COMMUNITY" title="Stories, support, and shared progress." description="Learn from your community, celebrate the wins, and share what keeps you moving."><div className="page-content">{isLoading ? <div className="loading-state" aria-busy="true">Loading posts…</div> : error ? <div className="error-state" role="alert">{getErrorMessage(error)} <button type="button" className="btn button button-outline button-small" onClick={() => mutate()}>Try again</button></div> : posts.length ? <><div className="post-grid">{posts.map((post) => <PostCard key={post._id || post.id} post={post} />)}</div><div className="pagination">{page <= 1 ? <button type="button" className="btn button button-outline button-small" disabled><ArrowLeft size={14} /> Previous</button> : <Link className="btn button button-outline button-small" href={`/community?page=${page - 1}`}><ArrowLeft size={14} /> Previous</Link>}<span>{page} of {totalPages}</span>{page >= totalPages ? <button type="button" className="btn button button-outline button-small" disabled>Next <ArrowRight size={14} /></button> : <Link className="btn button button-outline button-small" href={`/community?page=${page + 1}`}>Next <ArrowRight size={14} /></Link>}</div></> : <div className="empty-state"><Users className="empty-icon" /><h3>Your community is warming up</h3><p>When trainers share stories, you&apos;ll find them here.</p></div>}</div></PublicFrame>
}

function CommentThread({ item, user, onReply, onEdit, onDelete, editingId, editText, setEditText, saveEdit, cancelEdit }) {
 const commentId = item._id || item.id
 const authorId = item.author?._id || item.author?.id || item.authorId || item.userId
 const currentUserId = user?._id || user?.id
 const ownsComment = currentUserId && authorId && String(currentUserId) === String(authorId)
 const replies = Array.isArray(item.replies) ? item.replies : []
 return <article className="comment" id={`comment-${commentId}`}>
  <strong>{item.author?.name || item.authorName || 'Member'}</strong>
  {editingId === String(commentId) ? <form className="form-stack" onSubmit={(event) => saveEdit(event, commentId)}><label className="form-label">Edit comment<textarea className="textarea textarea-bordered textarea-field" value={editText} onChange={(event) => setEditText(event.target.value)} maxLength={2000} required /></label><div className="table-actions"><button type="submit">Save edit</button><button type="button" onClick={cancelEdit}>Cancel</button></div></form> : <p>{item.text || item.content}</p>}
  {editingId !== String(commentId) && <div className="table-actions">{user && <button type="button" onClick={() => onReply(commentId)}>Reply</button>}{ownsComment && <><button type="button" onClick={() => onEdit(item)}>Edit</button><button type="button" onClick={() => onDelete(commentId)}>Delete</button></>}</div>}
  {replies.map((reply) => <CommentThread key={reply._id || reply.id} item={reply} user={user} onReply={onReply} onEdit={onEdit} onDelete={onDelete} editingId={editingId} editText={editText} setEditText={setEditText} saveEdit={saveEdit} cancelEdit={cancelEdit} />)}
 </article>
}

export function PostDetailPage() {
 const { id } = useParams()
 const router = useRouter()
 const { user, loading: authLoading } = useAuth()
 const [comment, setComment] = useState('')
 const [replyTo, setReplyTo] = useState(null)
 const [busy, setBusy] = useState(false)
 const [editingId, setEditingId] = useState(null)
 const [editText, setEditText] = useState('')
 const [deleteId, setDeleteId] = useState(null)
 const [voteBusy, setVoteBusy] = useState(false)
 const { data, error, isLoading, mutate } = useSWR(!authLoading && user && id ? `/posts/${encodeURIComponent(id)}` : null, fetcher, { shouldRetryOnError: false })
 const { data: commentData, error: commentError, isLoading: commentsLoading, mutate: mutateComments } = useSWR(!authLoading && user && id ? `/posts/${encodeURIComponent(id)}/comments` : null, fetcher, { shouldRetryOnError: false })
 const post = data?.post || data?.item || values(data)
 const comments = listOf(commentData, 'comments')

 useEffect(() => {
  if (!authLoading && !user && id) {
   router.replace(`/login?redirect=${encodeURIComponent(`/community/${id}`)}`)
  }
 }, [authLoading, user, id, router])
 const vote = async (type) => {
  if (!user) return toast.error('Log in to vote')
  setVoteBusy(true)
  try { await api.patch(`/posts/${encodeURIComponent(id)}/vote`, { type }); await mutate() } catch (requestError) { toast.error(getErrorMessage(requestError)) } finally { setVoteBusy(false) }
 }
 const submitComment = async (event) => {
  event.preventDefault()
  if (!user) return toast.error('Log in to join the conversation')
  const text = comment.trim()
  if (!text) return
  setBusy(true)
  try { await api.post(`/posts/${encodeURIComponent(id)}/comments`, { text, parentId: replyTo }); setComment(''); setReplyTo(null); await mutateComments(); toast.success('Comment added') } catch (requestError) { toast.error(getErrorMessage(requestError)) } finally { setBusy(false) }
 }
 const beginEdit = (item) => { setEditingId(String(item._id || item.id)); setEditText(item.text || item.content || '') }
 const saveEdit = async (event, commentId) => {
  event.preventDefault()
  const text = editText.trim()
  if (!text) return
  try { await api.patch(`/comments/${encodeURIComponent(commentId)}`, { text }); setEditingId(null); setEditText(''); await mutateComments(); toast.success('Comment updated') } catch (requestError) { toast.error(getErrorMessage(requestError)) }
 }
 const confirmDelete = async () => {
  if (!deleteId) return
  try { await api.delete(`/comments/${encodeURIComponent(deleteId)}`); setDeleteId(null); await mutateComments(); toast.success('Comment deleted') } catch (requestError) { toast.error(getErrorMessage(requestError)) }
 }
 const startReply = (commentId) => { setReplyTo(commentId); document.getElementById('comment-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
 return <PublicFrame eyebrow="COMMUNITY STORY" title={authLoading || isLoading ? 'Loading story…' : post?.title || 'Community story'}><div className="page-content"><div className="post-detail">
  {authLoading || !user ? <div className="loading-state" aria-busy="true"><span className="loading loading-spinner" aria-hidden="true" />Checking your session…</div> : error ? <div className="error-state" role="alert">{getErrorMessage(error)} <button type="button" className="btn button button-outline button-small" onClick={() => mutate()}>Try again</button></div> : isLoading ? <div className="loading-state" aria-busy="true">Loading post…</div> : post ? <>
   <p className="eyebrow">{post.author?.name || post.authorName || 'MYGYM MEMBER'} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ''}</p>
   <img className="post-detail-image" src={post.image || post.imageUrl || '/mygym-hero.png'} alt={post.image || post.imageUrl ? `Image for ${post.title || 'community post'}` : 'MyGym training studio'} />
   <div className="post-body">{post.description || post.content}</div>
   <div className="post-actions"><button type="button" className="btn button button-outline button-small" disabled={voteBusy} onClick={() => vote('like')}><ThumbsUp size={15} /> {post.likes ?? 0}</button><button type="button" className="btn button button-outline button-small" disabled={voteBusy} onClick={() => vote('dislike')}><ThumbsDown size={15} /> {post.dislikes ?? 0}</button></div>
   <h2>Conversation <span className="muted">({comments.length})</span></h2>
   {user ? <form id="comment-form" className="form-stack" onSubmit={submitComment}><label className="form-label">{replyTo ? 'Write a reply' : 'Add a comment'}<textarea className="textarea textarea-bordered textarea-field" value={comment} onChange={(event) => setComment(event.target.value)} maxLength={2000} required placeholder="Share a thought…" /></label><div className="hero-actions"><button type="submit" className="btn button button-lime" disabled={busy}>{busy ? 'Posting…' : replyTo ? 'Post reply' : 'Post comment'}</button>{replyTo && <button type="button" className="btn button button-outline" onClick={() => setReplyTo(null)}>Cancel reply</button>}</div></form> : <p className="disabled-note">Log in to join the conversation. <Link href="/login">Sign in</Link></p>}
   {commentError ? <div className="error-state" role="alert">{getErrorMessage(commentError)} <button type="button" className="btn button button-outline button-small" onClick={() => mutateComments()}>Retry comments</button></div> : commentsLoading ? <div className="loading-state" aria-busy="true">Loading comments…</div> : comments.length ? comments.map((item) => <CommentThread key={item._id || item.id} item={item} user={user} onReply={startReply} onEdit={beginEdit} onDelete={setDeleteId} editingId={editingId} editText={editText} setEditText={setEditText} saveEdit={saveEdit} cancelEdit={() => { setEditingId(null); setEditText('') }} />) : <p className="muted">No comments yet. Start the conversation.</p>}
  </> : <div className="empty-state">This community post could not be found.</div>}
 </div></div>
 {deleteId && <div className="modal-scrim" role="alertdialog" aria-modal="true" aria-labelledby="delete-comment-title" aria-describedby="delete-comment-copy"><div className="modal-box"><p className="eyebrow">CONFIRM DELETE</p><h2 id="delete-comment-title">Delete this comment?</h2><p id="delete-comment-copy">This action can&apos;t be undone.</p><div className="modal-actions"><button type="button" className="btn button button-outline" onClick={() => setDeleteId(null)}>Cancel</button><button type="button" className="btn button button-lime" onClick={confirmDelete}>Delete comment</button></div></div><button className="modal-backdrop" type="button" aria-label="Cancel delete" onClick={() => setDeleteId(null)} /></div>}
 </PublicFrame>
}

export function AboutPage() {
 return <><SiteHeader /><main><section className="page-top"><div className="page-top-inner"><p className="eyebrow">OUR APPROACH</p><h1>Strength is something we build together.</h1><p>MyGym brings expert coaching and a welcoming community into one place—so everyone can find a way to move that feels like theirs.</p></div></section><section className="section"><div className="section-inner about-split"><div className="about-copy"><p className="eyebrow">WHY MYGYM</p><h2>Training that makes room for real life.</h2><p>We believe movement should make you feel more like yourself. That means great trainers who pay attention, thoughtful classes with space to grow, and a community that celebrates showing up just as much as hitting a milestone.</p><p>Whether you are finding your first class or refining a long-standing practice, MyGym makes it easier to connect with the people and sessions that help you move forward.</p><Link className="btn button button-lime" href="/classes">Find a class <ArrowRight size={16} /></Link></div><img src="/mygym-hero.png" alt="A member training with a coach at MyGym" /></div></section><section className="section category-section"><div className="section-inner"><p className="eyebrow">OUR MISSION</p><h2 className="section-title">Make expert-led movement more human, more welcoming, and easier to make a habit.</h2><div className="benefit-grid"><div className="benefit"><Users className="benefit-icon" /><h3>People first</h3><p>A positive community helps make progress feel possible.</p></div><div className="benefit"><HeartPulse className="benefit-icon" /><h3>Expert guidance</h3><p>Skilled trainers help turn intention into a practice that lasts.</p></div><div className="benefit"><ArrowUpRight className="benefit-icon" /><h3>Room to grow</h3><p>Explore new disciplines and meet your next goal at your pace.</p></div><div className="benefit"><MessageCircle className="benefit-icon" /><h3>Shared momentum</h3><p>Stories, advice, and encouragement make every step better.</p></div></div></div></section></main><SiteFooter /></>
}

export function AuthPage({ mode }) {
 return <Suspense fallback={<div className="loading-state">Loading…</div>}><AuthPageContent mode={mode} /></Suspense>
}

function AuthPageContent({ mode }) {
 const isLogin = mode === 'login'
 const router = useRouter()
 const searchParams = useSearchParams()
 const rawRedirect = searchParams.get('redirect') || '/'
 const targetUrl = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/'
 const { user, loading, loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth()
 const [show, setShow] = useState(false)
 const [email, setEmail] = useState('')
 const [name, setName] = useState('')
 const [role, setRole] = useState('user')
 const [imageFile, setImageFile] = useState(null)
 const [password, setPassword] = useState('')
 const [passwordConfirm, setPasswordConfirm] = useState('')
 const [busy, setBusy] = useState(false)
 const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === 'true'

 useEffect(() => {
  if (!loading && user) {
   router.replace(targetUrl)
  }
 }, [loading, user, router, targetUrl])

 const submit = async (e) => {
  e.preventDefault()
  if (!isLogin) {
   if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    toast.error('Password must be at least 6 characters and include one uppercase and one lowercase letter.')
    return
   }
   if (password !== passwordConfirm) {
    toast.error('Passwords do not match.')
    return
   }
  }
  setBusy(true)
  try {
   if (isLogin) {
    await loginWithEmail(email.trim(), password)
    toast.success('Welcome back!')
   } else {
    await registerWithEmail({ name: name.trim(), email: email.trim(), password, role, imageFile })
    toast.success('Account created!')
   }
   router.push(targetUrl)
  } catch (err) {
   toast.error(getErrorMessage(err))
  } finally {
   setBusy(false)
  }
 }

 const googleSignIn = async () => {
  setBusy(true)
  try {
   await loginWithGoogle()
  } catch (err) {
   toast.error(getErrorMessage(err))
   setBusy(false)
  }
 }

 return (
  <>
   <SiteHeader />
   <main className="auth-screen">
    <div className="auth-art">
     <img src="/mygym-hero.png" alt="Strength training in a MyGym studio" />
     <div className="auth-art-copy">
      <p className="eyebrow">SHOW UP FOR YOURSELF</p>
      <h2>Make strength part of your story.</h2>
     </div>
    </div>
    <div className="auth-panel">
     <div className="auth-form">
      <p className="eyebrow">WELCOME TO MYGYM</p>
      <h1>{isLogin ? 'Good to see you.' : 'Start your journey.'}</h1>
      <p>{isLogin ? 'Log in to find your next session.' : 'Create your member or trainer profile and find your people.'}</p>
      {googleEnabled && (
       <div className="form-stack" style={{ marginTop: 20 }}>
        <button
         className="btn button button-outline"
         type="button"
         disabled={busy}
         onClick={googleSignIn}
        >
         <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z" />
         </svg>
         Continue with Google
        </button>
        <div className="muted small" style={{ textAlign: 'center' }}>or</div>
       </div>
      )}
      <form className="form-stack" onSubmit={submit} style={{ marginTop: googleEnabled ? 14 : 20 }}>
       {!isLogin && (
        <div className="form-label">
         <span>Account role</span>
         <div role="radiogroup" aria-label="Account role" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
           type="button"
           role="radio"
           aria-checked={role === 'user'}
           className={`btn button button-small ${role === 'user' ? 'button-lime' : 'button-outline'}`}
           onClick={() => setRole('user')}
          >
           Member (User)
          </button>
          <button
           type="button"
           role="radio"
           aria-checked={role === 'trainer'}
           className={`btn button button-small ${role === 'trainer' ? 'button-lime' : 'button-outline'}`}
           onClick={() => setRole('trainer')}
          >
           Trainer
          </button>
         </div>
        </div>
       )}
       <label className="form-label">
        Email
        <input
         className="input input-bordered field"
         type="email"
         autoComplete="email"
         required
         value={email}
         onChange={(e) => setEmail(e.target.value)}
         placeholder="you@example.com"
        />
       </label>
       {!isLogin && (
        <>
         <label className="form-label">
          Full name
          <input
           className="input input-bordered field"
           autoComplete="name"
           required
           minLength={2}
           value={name}
           onChange={(e) => setName(e.target.value)}
           placeholder="Your name"
          />
         </label>
         <label className="form-label">
          Profile image (optional)
          <input
           className="file-input file-input-bordered field"
           type="file"
           accept="image/png,image/jpeg,image/webp"
           onChange={(e) => setImageFile(e.target.files?.[0] || null)}
           aria-describedby="profile-upload-note"
          />
          <span id="profile-upload-note" className="muted small">PNG, JPG, or WebP · max 5 MB</span>
         </label>
        </>
       )}
       <label className="form-label">
        Password
        <div style={{ display: 'flex', gap: 7 }}>
         <input
          className="input input-bordered field"
          type={show ? 'text' : 'password'}
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={isLogin ? 'Enter your password' : 'Min 6 chars, upper & lowercase'}
         />
         <button className="btn button button-outline button-small" type="button" onClick={() => setShow(!show)}>
          {show ? 'Hide' : 'Show'}
         </button>
        </div>
       </label>
       {!isLogin && (
        <label className="form-label">
         Confirm password
         <input
          className="input input-bordered field"
          type="password"
          autoComplete="new-password"
          minLength={6}
          required
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          placeholder="Repeat your password"
         />
        </label>
       )}
       <button className="btn button button-lime" type="submit" disabled={busy}>
        {busy ? (isLogin ? 'Signing in…' : 'Creating account…') : (isLogin ? 'Log in' : 'Create account')}
       </button>
      </form>
      <p className="form-note">
       {isLogin ? 'New to MyGym? ' : 'Already a member? '}
       <Link href={isLogin ? '/register' : '/login'}>{isLogin ? 'Create an account' : 'Log in'}</Link>
      </p>
     </div>
    </div>
   </main>
   <SiteFooter />
  </>
 )
}
