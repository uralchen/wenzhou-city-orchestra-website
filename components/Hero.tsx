import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
      <div className="container-page py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-slate-900">
              温州城交交响乐团
            </h1>
            <p className="mt-4 text-base md:text-lg text-slate-700 leading-relaxed">
              用音符连接城市与世界，以乐声讲述温州的当代故事。
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/concerts" className="btn-primary">查看演出日历</Link>
              <a href="mailto:info@example.com" className="btn-outline">订阅/联系</a>
            </div>
          </div>
          <div className="aspect-video rounded-xl bg-slate-200/60 shadow-inner flex items-center justify-center text-slate-500">
            视觉占位图
          </div>
        </div>
      </div>
    </section>
  )
}





