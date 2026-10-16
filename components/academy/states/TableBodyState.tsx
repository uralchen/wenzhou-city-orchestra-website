import EmptyState from '@/components/academy/states/EmptyState'
import ErrorState from '@/components/academy/states/ErrorState'
import LoadingState from '@/components/academy/states/LoadingState'

type TableBodyStateProps = {
  colSpan: number
  state: 'loading' | 'empty' | 'error'
  emptyTitle?: string
  emptyDescription?: string
  errorMessage?: string
  errorVariant?: 'network' | 'permission' | 'notFound' | 'generic'
  loadingLabel?: string
  onRetry?: () => void
}

export default function TableBodyState({
  colSpan,
  state,
  emptyTitle = '暂无数据',
  emptyDescription,
  errorMessage,
  errorVariant = 'generic',
  loadingLabel = '加载中...',
  onRetry,
}: TableBodyStateProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        {state === 'loading' && <LoadingState label={loadingLabel} variant="table" />}
        {state === 'empty' && (
          <EmptyState
            compact
            title={emptyTitle}
            description={emptyDescription}
          />
        )}
        {state === 'error' && (
          <ErrorState
            compact
            variant={errorVariant}
            message={errorMessage}
            onRetry={onRetry}
          />
        )}
      </td>
    </tr>
  )
}
