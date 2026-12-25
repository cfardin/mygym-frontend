'use client'

import Link from 'next/link'
import { ArrowUpRight, Clock3 } from 'lucide-react'

export default function ClassCard({ item = {} }) {
  const id = item._id || item.id
  const href = id ? `/classes/${encodeURIComponent(id)}` : '/classes'
  const image = item.image || item.imageUrl || '/mygym-hero.png'
  const title = item.name || item.title || 'Class details'
  return <article className="card class-card"><Link href={href} className="class-image-link"><img src={image} alt={item.image || item.imageUrl ? `${title} class` : 'MyGym training studio'} className="class-image" />{item.category && <span className="class-category">{item.category}</span>}</Link><div className="card class-card-content"><div className="class-title-row"><h3>{title}</h3><span className="class-price">{item.price == null ? '—' : `$${item.price}`}</span></div><p className="muted">with {item.trainer?.name || item.trainerName || item.instructor || 'Trainer not listed'}</p><div className="class-meta"><span><Clock3 size={14} /> {item.duration == null ? '—' : `${item.duration} min`}</span><Link href={href} aria-label={`View ${title} details`}><ArrowUpRight size={17} /></Link></div></div></article>
}
