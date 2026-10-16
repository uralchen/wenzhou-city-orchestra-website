"use client"
import { useMemo, useState } from 'react'

type Course = {
	id: number
	code: string
	name: string
	category: 'professional' | 'music_mandatory' | 'general'
	subCategory?: 'major' | 'minor' | 'elective-four' | 'elective-five'
	direction?: string
	level: number
	required: boolean
	schedule?: { day: string, period: string }[]
	teacher?: { name: string }
}

export type StudentProfile = {
	studentId: string
	name: string
	majorDirection: string
	level: number
	waivers: { courseCode: string }[]
	enrolmentWindowOpen: boolean
}

export default function AvailableCourses({ availableCourses }: { studentProfile: StudentProfile, availableCourses: Course[] }) {
	const [query, setQuery] = useState('')
	const [selected, setSelected] = useState<number | null>(null)
	const [submitting, setSubmitting] = useState(false)

	const onEnroll = async (id: number) => {
		setSubmitting(true)
		try {
			const response = await fetch('/api/student/enroll', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ courseIds: [id] }),
			})
			const json = await response.json()
			if (json.success) {
				alert(json.data?.message || '选课成功！')
				window.location.reload()
			} else {
				alert(json.error?.message || json.error || '选课失败')
			}
		} catch {
			alert('选课失败，请重试')
		} finally {
			setSubmitting(false)
		}
	}

	const filtered = useMemo(() => {
		let list = availableCourses
		if (query) list = list.filter(c => (c.name + c.code).toLowerCase().includes(query.toLowerCase()))
		return list
	}, [availableCourses, query])

	const inputClass = 'w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-navy'

	return (
		<div className="space-y-4">
			<div className="rounded-md border border-border bg-paper p-3 text-sm text-muted">
				术科与理论/必修课程由教务处统一安排，此处仅可选择<strong className="text-ink">一门五选一</strong>课程（声乐/吉他/键盘/贝斯/架子鼓）。
			</div>

			<input
				value={query}
				onChange={(e) => setQuery(e.target.value)}
				placeholder="搜索课程"
				className={inputClass}
			/>

			{filtered.length === 0 ? (
				<p className="text-sm text-muted">当前没有可选的五选一课程。若窗口已开放仍无课程，请联系教务处确认是否已推送。</p>
			) : (
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					{filtered.map((c) => (
						<button
							key={c.id}
							type="button"
							onClick={() => setSelected(c.id)}
							className={`rounded-md border p-4 text-left transition-colors ${
								selected === c.id
									? 'border-navy bg-paper'
									: 'border-border bg-surface hover:border-navy/30'
							}`}
						>
							<div className="font-semibold text-ink">{c.name}</div>
							<div className="mt-1 text-xs text-muted">{c.code} · 阶段 {c.level}</div>
							{c.teacher?.name && (
								<div className="mt-1 text-xs text-muted">教师: {c.teacher.name}</div>
							)}
						</button>
					))}
				</div>
			)}

			<div className="flex justify-end">
				<button
					type="button"
					disabled={selected == null || submitting}
					onClick={() => selected != null && onEnroll(selected)}
					className={`btn-academy ${selected == null || submitting ? 'cursor-not-allowed opacity-40' : ''}`}
				>
					{submitting ? '提交中…' : '确认选修'}
				</button>
			</div>
		</div>
	)
}
