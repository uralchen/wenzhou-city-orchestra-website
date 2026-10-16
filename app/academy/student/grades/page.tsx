import { Metadata } from 'next'
import Link from 'next/link'
import { loadPortalData } from '@/lib/academy/fetch-portal-data'
import { gradeService } from '@/lib/services/grade.service'

export const metadata: Metadata = { title: '成绩查询 - 学生中心' }

export default async function GradesPage() {
	const result = await loadPortalData((actor) => gradeService.getPublishedForStudent(actor))

	if (!result.ok) {
		return (
			<div className="px-4 py-6 sm:px-6 lg:px-8">
				<div className="portal-panel p-5 text-sm text-muted">
					{result.error.message || '无法加载成绩，请重新登录'}
				</div>
			</div>
		)
	}

	const data = result.data

	return (
		<div className="px-4 py-6 sm:px-6 lg:px-8">
			<div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
				<div>
					<p className="eyebrow">Student Portal</p>
					<h1 className="mt-2 font-serif text-3xl font-semibold text-ink">成绩查询</h1>
					<p className="mt-2 text-sm text-muted">查看考试成绩与成绩单</p>
				</div>
				<a href="/api/student/grades/pdf" className="btn-academy">
					导出成绩单（PDF）
				</a>
			</div>

			{(data.items || []).length === 0 ? (
				<div className="portal-panel p-5 text-sm text-muted">暂无已审核成绩。</div>
			) : (
				<div className="portal-panel overflow-hidden">
					<table className="data-table">
						<thead>
							<tr>
								<th>课程</th>
								<th>阶段</th>
								<th>类型</th>
								<th>教师</th>
								<th>成绩</th>
							</tr>
						</thead>
						<tbody>
							{(data.items || []).map((c) => (
								<tr key={c.id}>
									<td>{c.name}</td>
									<td>{c.level}</td>
									<td>{c.category}</td>
									<td>{c.teacher?.name || ''}</td>
									<td className="font-semibold text-ink">{c.grade}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}

			<div className="mt-6 flex flex-wrap gap-3">
				<Link href="/academy/student/my-courses" className="btn-outline">我的课程</Link>
				<Link href="/academy/student/timetable" className="btn-outline">我的课表</Link>
			</div>
		</div>
	)
}
