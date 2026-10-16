import { Metadata } from 'next'
import { getContentMap } from '@/lib/content-map'

type MediaItem = {
  id?: string
  title?: string
  url?: string
  src?: string
  alt?: string
  description?: string
  type?: string
}

type MediaSection = {
  title?: string
  description?: string
  featuredPhotos?: MediaItem[]
  featuredVideos?: MediaItem[]
}

export async function generateMetadata(): Promise<Metadata> {
  const contentMap = await getContentMap()
  const seo = contentMap.seo as { defaultTitle?: string; defaultDescription?: string } | undefined
  const media = contentMap.media as MediaSection | undefined

  return {
    title: media?.title ? `${media.title} - 温州城交交响乐团` : seo?.defaultTitle,
    description: media?.description || seo?.defaultDescription,
  }
}

export default async function MediaPage() {
  const contentMap = await getContentMap()
  const media = (contentMap.media || {}) as MediaSection
  const photos = media.featuredPhotos || []
  const videos = media.featuredVideos || []
  const isEmpty = photos.length === 0 && videos.length === 0

  return (
    <div className="page-shell">
      <section className="border-b border-border bg-ink">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow text-brass">Media</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-paper sm:text-5xl">
            {media.title || '媒体库'}
          </h1>
          {media.description ? (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-paper/70">
              {media.description}
            </p>
          ) : null}
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          {isEmpty ? (
            <div className="border border-dashed border-border py-20 text-center">
              <p className="font-serif text-xl text-ink">暂无媒体内容</p>
              <p className="mt-2 text-sm text-muted">精彩照片与视频正在整理中，敬请期待。</p>
            </div>
          ) : (
            <div className="space-y-16">
              {photos.length > 0 && (
                <div>
                  <div className="mb-8">
                    <p className="eyebrow">Photography</p>
                    <h2 className="section-title mt-2 font-serif">精选图片</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                    {photos.map((photo, index) => {
                      const src = photo.url || photo.src || ''
                      return (
                        <div
                          key={photo.id || src || index}
                          className="aspect-square overflow-hidden border border-border bg-border/40"
                        >
                          <img
                            src={src}
                            alt={photo.alt || photo.title || `图片 ${index + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {videos.length > 0 && (
                <div>
                  <div className="mb-8">
                    <p className="eyebrow">Video</p>
                    <h2 className="section-title mt-2 font-serif">精选视频</h2>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2">
                    {videos.map((video, index) => {
                      const url = video.url || ''
                      const isExternalEmbed = url.includes('youtube.com') || url.includes('vimeo.com')

                      return (
                        <article
                          key={video.id || url || index}
                          className="overflow-hidden border border-border bg-paper"
                        >
                          <div className="aspect-video bg-border/40">
                            {isExternalEmbed ? (
                              <iframe
                                className="h-full w-full"
                                src={url}
                                title={video.title || `视频 ${index + 1}`}
                                allowFullScreen
                              />
                            ) : (
                              <video
                                className="h-full w-full object-cover"
                                src={url}
                                controls
                                preload="metadata"
                              />
                            )}
                          </div>
                          {(video.title || video.description) && (
                            <div className="border-t border-border p-5">
                              {video.title && (
                                <h3 className="font-serif text-lg font-semibold text-ink">{video.title}</h3>
                              )}
                              {video.description && (
                                <p className="mt-2 text-sm text-muted">{video.description}</p>
                              )}
                            </div>
                          )}
                        </article>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
