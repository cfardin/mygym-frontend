import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export default function PostCard({ post }) {
  const id = post?._id || post?.id
  return <article className="card post-card"><Link href={`/community/${id}`} className="post-image-wrap"><img src={post.image || post.imageUrl || '/mygym-hero.png'} alt="" className="post-image" /></Link><div className="post-copy"><p className="eyebrow">{post.author?.role || post.authorRole || 'COMMUNITY'} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'MYGYM JOURNAL'}</p><h3>{post.title}</h3><p className="muted line-clamp-2">{post.description || post.content || ''}</p><Link className="inline-link" href={`/community/${id}`}>Read story <ArrowUpRight size={15} /></Link></div></article>
}
