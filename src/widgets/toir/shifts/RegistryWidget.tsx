'use client'
import { Filters } from '@/features/toir/shifts/filters/Filters'
import { ShiftsTable } from '@/features/toir/shifts/table/Table'
import { CreateEditModal } from '@/features/toir/shifts/modals/CreateEditModal'
import { Button } from '@/shared/ui/Button'
import { useState } from 'react'

export default function RegistryWidget() {
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <Filters />
        <Button onClick={() => setOpen(true)}>Новая смена</Button>
      </div>
      <ShiftsTable />
      <CreateEditModal open={open} onClose={() => setOpen(false)} />
    </div>
  )
}