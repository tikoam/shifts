'use client'
import { useMemo } from 'react'
import { useShiftsList } from '@/entities/shift/api'
import { useShiftFilters } from '../filters/model'
import { Table as UITable } from '@/shared/ui/Table'

export function ShiftsTable() {
  const filters = useShiftFilters()
  const { data, isLoading } = useShiftsList(filters)

  const rows = useMemo(() => (data?.items || []).map(s => ({
    id: s.id,
    name: s.name,
    code: s.code,
    status: s.status,
    unit: s.unit,
    supervisorId: s.supervisorId
  })), [data])

  return (
    <UITable
      loading={isLoading}
      columns={[
        { key: 'name', title: 'Название', sortable: true },
        { key: 'code', title: 'Обозначение', sortable: true },
        { key: 'unit', title: 'Цех/участок' },
        { key: 'status', title: 'Статус' }
      ]}
      rows={rows}
      page={filters.page}
      pageSize={filters.pageSize}
      total={data?.total || 0}
      onSortChange={(sort) => filters.set({ sort, page: 1 })}
      onPageChange={(page) => filters.set({ page })}
      onPageSizeChange={(pageSize) => filters.set({ pageSize, page: 1 })}
    />
  )
}