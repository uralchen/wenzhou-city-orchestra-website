import Link from 'next/link'

export interface EventItem {
  id: string
  title: string
  date: string
  venue: string
  cover?: string
  description?: string
}

export default function EventCard({ event }: { event: EventItem }) {
  return (
    <Link href={`/concerts/${event.id}`} className="group block rounded-lg border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="aspect-video bg-slate-100 flex items-center justify-center text-slate-400">
        {event.cover ? <img src={event.cover} alt={event.title} className="h-full w-full object-cover" /> : '封面'}
      </div>
      <div className="p-4">
        <div className="text-sm text-slate-500">{new Date(event.date).toLocaleDateString('zh-CN')}</div>
        <div className="mt-1 font-medium text-slate-900 group-hover:text-slate-700">{event.title}</div>
        <div className="mt-1 text-sm text-slate-600">{event.venue}</div>
      </div>
    </Link>
  )
}





