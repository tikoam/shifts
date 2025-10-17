'use client'
import { useShiftFilters } from './model'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'

export function Filters() {
  const { q, status, unit, set } = useShiftFilters()
  return (
    <div className="grid grid-cols-4 gap-2 items-end">
      <Input label="Поиск" value={q || ''} onChange={(e) => set({ q: e.target.value, page: 1 })} />
      <Select label="Статус" value={status || ''} onValueChange={(v) => set({ status: v as any, page: 1 })}
        options={[{ value: '', label: 'Все' }, { value: 'active', label: 'Активна' }, { value: 'inactive', label: 'Неактивна' }, { value: 'closed', label: 'Закрыта' }]}
      />
      <Input label="Цех/участок" value={unit || ''} onChange={(e) => set({ unit: e.target.value, page: 1 })} />
      <div className="justify-self-end"><Button onClick={() => set({ q: '', status: undefined, unit: undefined, page: 1 })}>Сброс</Button></div>
    </div>
  )
}