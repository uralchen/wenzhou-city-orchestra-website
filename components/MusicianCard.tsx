export interface MusicianItem {
  id: string
  name: string
  role: string
  photo?: string
  bio?: string
  socials?: { platform: string; url: string }[]
}

export default function MusicianCard({ musician }: { musician: MusicianItem }) {
  return (
    <div className="group overflow-hidden border border-border bg-paper transition-colors hover:border-ink/20">
      <div className="aspect-[4/5] bg-border/40">
        {musician.photo ? (
          <img
            src={musician.photo}
            alt={musician.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">照片待更新</div>
        )}
      </div>
      <div className="border-t border-border p-4">
        <div className="font-serif text-lg font-semibold text-ink group-hover:text-navy">{musician.name}</div>
        <div className="mt-1 text-sm text-muted">{musician.role}</div>
        {musician.socials?.length ? (
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            {musician.socials.map((s) => (
              <a
                key={s.url}
                href={s.url}
                className="text-brass underline-offset-4 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                {s.platform}
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
