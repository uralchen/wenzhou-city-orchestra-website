import { Metadata } from 'next'
import Link from 'next/link'
import AvailableCourses, { StudentProfile } from '../components/AvailableCourses'
import { loadPortalData } from '@/lib/academy/fetch-portal-data'
import { studentPortalService } from '@/lib/services/student-portal.service'

export const metadata: Metadata = { title: '我的课程 - 学生中心' }

const CATEGORY_LABELS = {
	professional: '专业课',
	music_mandatory: '音乐必修课',
	general: '通识课程',
} as const

export default async function MyCoursesPage() {
	const result = await loadPortalData(async (actor) => {
		const [profile, enrolled, available] = await Promise.all([
			studentPortalService.getProfile(actor),
			studentPortalService.getEnrolled(actor),
			studentPortalService.getAvailable(actor),
		])
		return { profile, enrolled, available }
	})

	if (!result.ok) {
		return (
			<div className="px-4 py-6 sm:px-6 lg:px-8">
				<div className="portal-panel p-5 text-sm text-muted">
					{result.error.message || '无法加载课程数据，请重新登录'}
				</div>
			</div>
		)
	}

	const { profile, enrolled, available } = result.data

	return (
		<div className="px-4 py-6 sm:px-6 lg:px-8">
			<div className="mb-8 border-b border-border pb-6">
				<p className="eyebrow">Student Portal</p>
				<h1 className="mt-2 font-serif text-3xl font-semibold text-ink">我的课程</h1>
				<p className="mt-2 text-sm text-muted">查看已选课程与可选课程</p>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="space-y-4 lg:col-span-2">
					<div className="portal-panel p-5">
						<div className="mb-4 flex items-center justify-between">
							<h2 className="font-semibold text-ink">已选课程</h2>
							<Link href="/academy/student/timetable" className="text-sm text-navy hover:underline">
								查看课表 →
							</Link>
						</div>
						<div className="space-y-4">
							{(['professional', 'music_mandatory', 'general'] as const).map((cat) => (
								<div key={cat} className="border border-border rounded-md overflow-hidden">
									<div className="border-b border-border bg-paper px-3 py-2 text-sm font-medium text-ink">
										{CATEGORY_LABELS[cat]}
									</div>
									<div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-2">
										{(enrolled[cat] || []).map((c) => (
											<div key={c.id} className="border border-border bg-surface p-3 rounded-md">
												<div className="font-medium text-ink">{c.name}</div>
												<div className="mt-1 text-xs text-muted">阶段 {c.level} · {c.code}</div>
												{c.direction && <div className="mt-1 text-xs text-muted">方向: {c.direction}</div>}
												{c.teacher?.name && <div className="mt-1 text-xs text-muted">教师: {c.teacher.name}</div>}
												{typeof c.grade === 'number' && (
													<div className="mt-2 text-xs text-muted">
														成绩: <span className="font-medium text-ink">{c.grade}</span>
													</div>
												)}
											</div>
										))}
										{(enrolled[cat] || []).length === 0 && (
											<p className="col-span-full text-sm text-muted">暂无课程</p>
										)}
									</div>
								</div>
							))}
						</div>
					</div>
				</div>

				<div className="space-y-4">
					<div className="portal-panel p-5">
						<div className="font-semibold text-ink">我的课表</div>
						<p className="mt-1 text-sm text-muted">查看本周课程安排</p>
						<Link href="/academy/student/timetable" className="btn-academy mt-4 inline-flex">
							查看课表
						</Link>
					</div>

					<div className="portal-panel p-5">
						<div className="flex items-center justify-between">
							<div className="font-semibold text-ink">可选课程</div>
							<a href="#available" className="text-sm text-navy hover:underline">前往 →</a>
						</div>
						{!profile.enrolmentWindowOpen && (
							<div className="mt-3 border border-border bg-paper p-3 text-sm text-muted rounded-md">
								选课尚未开放，若有疑问请联系教务处。
							</div>
						)}
					</div>
				</div>
			</div>

			<div id="available" className="mt-6">
				{profile.enrolmentWindowOpen && (
					<div className="portal-panel p-5">
						<p className="mb-4 text-sm text-muted">
							可选课程仅为「五选一」。术科与必修由教务分配，请在上方「已选课程」查看。
						</p>
						<AvailableCourses
							studentProfile={profile as StudentProfile}
							availableCourses={available.available || []}
						/>
					</div>
				)}
			</div>
		</div>
	)
}
