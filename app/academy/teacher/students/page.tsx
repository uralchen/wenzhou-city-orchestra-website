import { Metadata } from 'next'
import Link from 'next/link'
import StudentManagement from '../components/StudentManagement'

export const metadata: Metadata = { title: '学生管理 - 教师中心' }

async function fetchJSON(path: string) {
  const base = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const res = await fetch(`${base}${path}`, { cache: 'no-store' })
  if (!res.ok) return null
  const json = await res.json()
  return json.success ? json.data : json
}

export default async function StudentManagementPage() {
  const students = await fetchJSON('/api/teacher/students') as any

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="eyebrow">Teacher / Students</p>
          <h1 className="section-title mt-2 font-serif">学生管理</h1>
        </div>

        <div className="mb-6">
          <Link href="/academy/teacher" className="inline-flex items-center gap-2 text-sm text-navy hover:text-ink">
            <span>←</span>
            <span>返回教师中心</span>
          </Link>
        </div>

        <div className="portal-panel p-6">
          <StudentManagement students={students} />
        </div>
      </div>
    </div>
  )
}
