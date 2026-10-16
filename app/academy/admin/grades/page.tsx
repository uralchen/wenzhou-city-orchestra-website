import { Metadata } from 'next'
import Link from 'next/link'
import GradeApprovalCenter from '../components/GradeApprovalCenter'
import { ErrorState } from '@/components/academy/states'
import { loadAdminData, getErrorVariant } from '@/lib/academy/fetch-admin-data'
import { gradeService } from '@/lib/services/grade.service'

export const metadata: Metadata = { title: '成绩审核中心 - 教务处' }

export default async function GradeApprovalPage() {
  const result = await loadAdminData((actor) => gradeService.listPending(actor))

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="eyebrow">Administration / Grades</p>
          <h1 className="section-title mt-2 font-serif">成绩审核中心</h1>
        </div>

        <div className="mb-6">
          <Link href="/academy/admin" className="inline-flex items-center gap-2 text-sm text-navy hover:text-ink">
            <span>←</span>
            <span>返回教务管理</span>
          </Link>
        </div>

        <div className="portal-panel p-6">
          {!result.ok ? (
            <ErrorState variant={getErrorVariant(result.error)} message={result.error.message} />
          ) : (
            <GradeApprovalCenter gradeData={result.data as any} />
          )}
        </div>
      </div>
    </div>
  )
}
