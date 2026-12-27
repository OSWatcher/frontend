import { ChangeStatus } from '@/graphql-types'

export const CHANGE_STYLES: Record<
  ChangeStatus,
  { label: string; background: string; color: string }
> = {
  [ChangeStatus.Added]: { label: 'Added', background: '#dcfce7', color: '#166534' },
  [ChangeStatus.Modified]: { label: 'Modified', background: '#fef3c7', color: '#92400e' },
  [ChangeStatus.Removed]: { label: 'Removed', background: '#fee2e2', color: '#991b1b' },
  [ChangeStatus.Unchanged]: { label: 'Unchanged', background: '#f3f4f6', color: '#6b7280' }
}
