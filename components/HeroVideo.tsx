"use client"
import { useEffect, useRef, useState } from "react"

type Track = {
  id: string
  title: string
  composer: string
  videoUrl: string
  poster?: string
}

const DEFAULT_TRACKS: Track[] = [
  {
    id: "tchaikovsky-romeo",
    title: "罗密欧与朱丽叶序曲",
    composer: "柴可夫斯基",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    poster: "https://images.unsplash.com/photo-1525286116112-b59af11adad1?q=80&w=1600&auto=format&fit=crop"
  },
  {
    id: "dvorak-symphony9",
    title: "第九交响曲（自新大陆）",
    composer: "德沃夏克",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    poster: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?q=80&w=1600&auto=format&fit=crop"
  },
  {
    id: "mozart-serenade",
    title: "小夜曲",
    composer: "莫扎特",
    videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    poster: "https://images.unsplash.com/photo-1525362081669-2b476bb628c3?q=80&w=1600&auto=format&fit=crop"
  }
]

export default function HeroVideo({ tracks = DEFAULT_TRACKS }: { tracks?: Track[] }) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [activeId, setActiveId] = useState(tracks[0]?.id)

  const active = tracks.find(t => t.id === activeId) || tracks[0]

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const play = async () => {
      try {
        v.muted = true
        await v.play()
      } catch {
        // autoplay 可能被阻止，静默忽略
      }
    }
    play()
  }, [activeId])

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="lg:col-span-2 rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-black/40">
        <video
          key={active?.id}
          ref={videoRef}
          className="w-full h-[38vh] sm:h-[48vh] lg:h-[56vh] object-cover"
          src={active?.videoUrl}
          poster={active?.poster}
          muted
          playsInline
          autoPlay
          loop
          controls
        />
      </div>

      <div className="rounded-2xl bg-white/85 backdrop-blur-md border border-white/30 shadow-xl p-4 lg:p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">精选曲目</h3>
        <ul className="space-y-2 max-h-[56vh] overflow-auto pr-1">
          {tracks.map(t => (
            <li key={t.id}>
              <button
                onClick={() => setActiveId(t.id)}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 hover:shadow-md hover:-translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                  activeId === t.id
                    ? "bg-amber-100/90 border border-amber-300 text-amber-900"
                    : "bg-white border border-gray-200 text-gray-800"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-sm text-gray-500">{t.composer}</p>
                  </div>
                  {activeId === t.id && (
                    <span className="text-amber-600 text-sm">正在播放</span>
                  )}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}




