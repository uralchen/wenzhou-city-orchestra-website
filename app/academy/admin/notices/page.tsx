import { Metadata } from 'next'
import Link from 'next/link'
import NoticeManagement from '../components/NoticeManagement'
import { ErrorState } from '@/components/academy/states'
import { loadAdminData, getErrorVariant } from '@/lib/academy/fetch-admin-data'
import { adminNoticeService } from '@/lib/services/admin-notice.service'

export const metadata: Metadata = { title: '公告管理 - 教务处' }

export default async function NoticeManagementPage() {
  const result = await loadAdminData((actor) => adminNoticeService.list(actor))

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="eyebrow">Administration / Notices</p>
          <h1 className="section-title mt-2 font-serif">公告管理</h1>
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
            <NoticeManagement noticeData={result.data as any} />
          )}
        </div>
      </div>
    </div>
  )
}
