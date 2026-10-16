import { Metadata } from 'next'
import Link from 'next/link'
import GradeManagement from '../components/GradeManagement'
import { loadPortalData, getErrorVariant } from '@/lib/academy/fetch-portal-data'
import { ErrorState } from '@/components/academy/states'
import { gradeService } from '@/lib/services/grade.service'
import { adminMockService } from '@/lib/services/admin.service'

export const metadata: Metadata = { title: '学生成绩 - 教师中心' }

export default async function GradeManagementPage() {
  const result = await loadPortalData(async (actor) => {
    const [grades, examPeriods] = await Promise.all([
      gradeService.listByTeacher(actor),
      adminMockService.getExamPeriods(),
    ])
    return { grades, examPeriods }
  })

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="eyebrow">Teacher / Grades</p>
          <h1 className="section-title mt-2 font-serif">学生成绩管理</h1>
          <p className="mt-2 text-sm text-muted">
            状态说明：草稿 → 待审核 → 已通过 / 已驳回。驳回后可修改分数并重新提交。
          </p>
        </div>

        <div className="mb-6">
          <Link href="/academy/teacher" className="inline-flex items-center gap-2 text-sm text-navy hover:text-ink">
            <span>←</span>
            <span>返回教师中心</span>
          </Link>
        </div>

        <div className="portal-panel p-6">
          {!result.ok ? (
            <ErrorState
              variant={getErrorVariant(result.error)}
              message={result.error.message || '无法加载成绩，请重新登录或联系教务处'}
            />
          ) : (
            <GradeManagement
              gradeData={result.data.grades}
              examPeriods={result.data.examPeriods}
            />
          )}
        </div>
      </div>
    </div>
  )
}
