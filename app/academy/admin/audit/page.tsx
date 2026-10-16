import Link from 'next/link'
import { ErrorState } from '@/components/academy/states'
import TableBodyState from '@/components/academy/states/TableBodyState'
import { loadAdminData, getErrorVariant } from '@/lib/academy/fetch-admin-data'
import { adminAuditService } from '@/lib/services/admin.service'

export default async function AdminAuditPage() {
  const result = await loadAdminData(() => adminAuditService.listRecent())

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="eyebrow">Administration / Audit</p>
          <h1 className="section-title mt-2 font-serif">审计日志</h1>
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
                    <th>时间</th>
                    <th>操作者</th>
                    <th>动作</th>
                    <th>对象</th>
                    <th>详情</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.items.length === 0 ? (
                    <TableBodyState
                      colSpan={5}
                      state="empty"
                      emptyTitle="暂无审计日志"
                      emptyDescription="系统操作记录将显示在这里。"
                    />
                  ) : (
                    result.data.items.map((a) => (
                      <tr key={a.id}>
                        <td className="text-muted">{new Date(a.createdAt).toLocaleString('zh-CN')}</td>
                        <td>{a.actorId}</td>
                        <td>{a.action}</td>
                        <td>{a.entity}#{a.entityId || '-'}</td>
                        <td className="max-w-[420px] break-words text-xs text-muted">{a.detail}</td>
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
