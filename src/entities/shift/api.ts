'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { Shift, ShiftBase, ShiftPage, ShiftQuery, ShiftMember, ShiftStatus } from './model'
import { toirClient } from '@/shared/api/clients/toirClient'

const parse = <T>(schema: z.ZodType<T>) => (data: unknown) => schema.parse(data)

const keys = {
  list: (q: z.infer<typeof ShiftQuery>) => ['shift', 'list', q] as const,
  item: (id: string) => ['shift', id] as const,
  members: (id: string) => ['shift', 'members', id] as const,
}

export function useShiftsList(q: Partial<z.infer<typeof ShiftQuery>>) {
  const query = ShiftQuery.parse(q)
  return useQuery({
    queryKey: keys.list(query),
    queryFn: async () => {
      const params = new URLSearchParams()
      Object.entries(query).forEach(([k, v]) => { if (v !== undefined) params.set(k, String(v)) })
      const data = await toirClient.fetchJson(`/api/toir/shifts?${params.toString()}`)
      return ShiftPage.parse(data)
    },
    // we can configure this query
    // staleTime: 30_000,          
    // gcTime: 5 * 60_000,  
    // keepPreviousData: true, 
    // refetchOnWindowFocus: false
  })
}

export function useShift(id: string) {
  return useQuery({
    queryKey: keys.item(id),
    queryFn: async () => parse(Shift)(await toirClient.fetchJson(`/api/toir/shifts/${id}`)),
    enabled: !!id
  })
}

export function useCreateShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: z.infer<typeof ShiftBase>) => {
      return parse(Shift)(await toirClient.fetchJson(`/api/toir/shifts`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }))
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shift', 'list'] }) }
  })
}

export function useUpdateShift(id: string, ifUnmodifiedSince?: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (patch: Partial<z.infer<typeof ShiftBase>>) => {
      return parse(Shift)(await toirClient.fetchJson(`/api/toir/shifts/${id}`, {
        method: 'PATCH',
        headers: ifUnmodifiedSince ? { 'If-Unmodified-Since': ifUnmodifiedSince } : undefined,
        body: JSON.stringify(patch)
      }))
    },
    onSuccess: (data) => {
      qc.setQueryData(keys.item(id), data)
      qc.invalidateQueries({ queryKey: ['shift', 'list'] })
    }
  })
}

export function useDeleteShift() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      await toirClient.fetchJson(`/api/toir/shifts/${id}`, { method: 'DELETE' })
      return id
    },
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ['shift', 'list'] })
      const prev = qc.getQueryData<any>(['shift', 'list'])
      // remove item from cached list
      // prev.forEach(([key, page]) => {
      //   if (!page?.items) return
      //   qc.setQueryData(key, { ...page, items: page.items.filter((x:any)=>x.id!==id), total: Math.max(0,(page.total||0)-1) })
      // })
      return { prev }
    },
     onError: (_err, _id, ctx) => {
      // revert back
      // ctx?.prevLists?.forEach(([key, snapshot]: any) => qc.setQueryData(key, snapshot))
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['shift', 'list'] }) }
  })
}

export function useChangeShiftStatus(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (status: z.infer<typeof ShiftStatus>) => {
      return parse(Shift)(await toirClient.fetchJson(`/api/toir/shifts/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status })
      }))
    },
    onSuccess: (data) => {
      qc.setQueryData(keys.item(id), data)
      qc.invalidateQueries({ queryKey: ['shift', 'list'] })
    }
  })
}

export function useAddMember(shiftId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { userId: string; role: string }) => {
      return parse(ShiftMember)(await toirClient.fetchJson(`/api/toir/shifts/${shiftId}/members`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }))
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: keys.item(shiftId) }) }
  })
}

export function useRemoveMember(shiftId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (memberId: string) => {
      await toirClient.fetchJson(`/api/toir/shifts/${shiftId}/members/${memberId}`, { method: 'DELETE' })
      return memberId
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: keys.item(shiftId) }) }
  })
}