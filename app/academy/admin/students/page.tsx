import Link from 'next/link'
import { ErrorState } from '@/components/academy/states'
import TableBodyState from '@/components/academy/states/TableBodyState'
import { loadAdminData, getErrorVariant } from '@/lib/academy/fetch-admin-data'
import { adminStudentService } from '@/lib/services/admin.service'

export default async function AdminStudentsPage() {
  const result = await loadAdminData((actor) => adminStudentService.list(actor))

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="eyebrow">Administration / Students</p>
          <h1 className="section-title mt-2 font-serif">学生管理</h1>
        </div>
        <Link href="/academy/admin" className="inline-flex text-sm text-navy hover:text-ink">
          ← 返回教务管理
        </Link>
        <div className="portal-panel p-4 sm:p-6">
          {!result.ok ? (
            <ErrorState variant={getErrorVariant(result.error)} message={result.error.message} />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>学号</th>
                    <th>姓名</th>
                    <th>专业/阶段</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.items.length === 0 ? (
                    <TableBodyState
                      colSpan={3}
                      state="empty"
                      emptyTitle="暂无学生"
                      emptyDescription="当前还没有学生档案，可通过学务处批量导入。"
                    />
                  ) : (
                    result.data.items.map((s) => (
                      <tr key={s.id}>
                        <td>{s.studentId}</td>
                        <td>{s.name}</td>
                        <td>{s.major || '—'} / {s.level ?? '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
