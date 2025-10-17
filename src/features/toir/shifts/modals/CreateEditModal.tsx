'use client'
import { useCreateShift, useUpdateShift } from '@/entities/shift/api'
import { useState } from 'react'
import { Dialog } from '@/shared/ui/Dialog'
import { Input, Textarea, Button } from '@/shared/ui'

export function CreateEditModal({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: any }) {
  const [form, setForm] = useState(initial || { name: '', code: '', description: '' })
  const create = useCreateShift()
  const update = useUpdateShift(initial?.id, initial?.updatedAt)

  const save = async () => {
    try {
      if (initial?.id) await update.mutateAsync(form)
      else await create.mutateAsync(form)
      onClose()
    } catch (e: any) { }
  }

  return (
    <Dialog open={open} onClose={onClose} title={initial ? 'Редактировать смену' : 'Новая смена'}>
      <div className="grid gap-2">
        <Input label="Название" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Обозначение" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <Textarea label="Описание" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <div className="justify-self-end"><Button onClick={save}>Сохранить</Button></div>
      </div>
    </Dialog>
  )
}