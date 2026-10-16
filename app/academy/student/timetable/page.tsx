import { Fragment } from 'react'
import { Metadata } from 'next'
import { loadPortalData } from '@/lib/academy/fetch-portal-data'
import { studentPortalService } from '@/lib/services/student-portal.service'

export const metadata: Metadata = { title: '我的课表 - 学生中心' }

const CATEGORY_STYLE: Record<string, string> = {
	professional: 'border-navy/30 bg-navy text-white',
	music_mandatory: 'border-ink/20 bg-ink text-white',
	general: 'border-border bg-paper text-ink',
}

export default async function TimetablePage() {
	const result = await loadPortalData((actor) => studentPortalService.getTimetable(actor))

	if (!result.ok) {
		return (
			<div className="px-4 py-6 sm:px-6 lg:px-8">
				<div className="portal-panel p-5 text-sm text-muted">
					{result.error.message || '无法加载课表，请重新登录'}
				</div>
			</div>
		)
	}

	const data = result.data
	const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
	const slots = ['上午', '下午', '晚上']

	return (
		<div className="px-4 py-6 sm:px-6 lg:px-8">
			<div className="mb-8 border-b border-border pb-6">
				<p className="eyebrow">Student Portal</p>
				<h1 className="mt-2 font-serif text-3xl font-semibold text-ink">我的课表</h1>
				<p className="mt-2 text-sm text-muted">查看本周课程时间安排</p>
			</div>

			<div className="portal-panel overflow-auto p-4">
				<div className="min-w-[900px]">
					<div className="grid grid-cols-8 gap-2">
						<div />
						{days.map((d) => (
							<div key={d} className="text-center text-sm font-medium text-ink">{d}</div>
						))}
						{slots.map((slot) => (
							<Fragment key={slot}>
								<div className="py-3 text-sm font-medium text-ink">{slot}</div>
								{days.map((d) => {
									const cell = (data.items || []).filter(
										(it) => it.schedule?.day === d && it.schedule?.period === slot
									)
									return (
										<div key={`${d}-${slot}`} className="min-h-[80px] rounded-md border border-border bg-surface p-2">
											{cell.map((c) => (
												<div
													key={c.id}
													className={`mb-2 rounded-sm border px-2 py-1 text-xs ${CATEGORY_STYLE[c.category] || CATEGORY_STYLE.general}`}
												>
													<div className="font-semibold">{c.name}</div>
													<div className="opacity-80">
														{c.location || ''}{c.teacher?.name ? ` · ${c.teacher.name}` : ''}
													</div>
												</div>
											))}
										</div>
									)
								})}
							</Fragment>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}
