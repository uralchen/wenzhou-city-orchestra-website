import Link from 'next/link'
import { EmptyState, ErrorState } from '@/components/academy/states'
import { loadAdminData, getErrorVariant } from '@/lib/academy/fetch-admin-data'
import { adminPermissionService } from '@/lib/services/admin.service'

export default async function AdminPermissionsPage() {
  const result = await loadAdminData(() => adminPermissionService.listRoles())

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="eyebrow">Administration / Permissions</p>
          <h1 className="section-title mt-2 font-serif">权限管理</h1>
        </div>
        <Link href="/academy/admin" className="inline-flex text-sm text-navy hover:text-ink">
          ← 返回教务管理
        </Link>
        <div className="portal-panel p-4 sm:p-6">
          {!result.ok ? (
            <ErrorState variant={getErrorVariant(result.error)} message={result.error.message} />
          ) : result.data.roles.length === 0 ? (
            <EmptyState
              title="暂无角色配置"
              description="系统中尚未定义任何角色与权限。"
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {result.data.roles.map((r) => (
                <div key={r.id} className="border border-border bg-paper p-4">
                  <div className="font-medium text-ink">{r.name}</div>
                  <div className="mt-1 text-sm text-muted">{r.description || '—'}</div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.permissions.map((p) => (
                      <span
                        key={p.id}
                        className="status-pill border border-border bg-surface text-muted"
                      >
                        {p.permission}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
