import { z } from 'zod'

export const ShiftStatus = z.enum(['active','inactive','closed'])
export const ShiftId = z.string().uuid()

export const ShiftMember = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.string().min(1),
  addedAt: z.string().datetime()
})

export const ShiftBase = z.object({
  name: z.string().min(1),
  code: z.string().min(1).max(32),
  activity: z.string().optional(),
  unit: z.string().optional(),
  orgNodeId: z.string().uuid().optional(),
  supervisorId: z.string().uuid().optional(),
  focus: z.string().optional(),
  description: z.string().optional()
})

export const Shift = ShiftBase.extend({
  id: ShiftId,
  status: ShiftStatus,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  closedAt: z.string().datetime().nullable().optional(),
  members: z.array(ShiftMember).default([])
})

export type TShift = z.infer<typeof Shift>
export type TShiftMember = z.infer<typeof ShiftMember>

export const ShiftQuery = z.object({
  q: z.string().optional(),
  status: ShiftStatus.optional(),
  unit: z.string().optional(),
  orgNodeId: z.string().uuid().optional(),
  page: z.coerce.number().min(1).default(1),
  pageSize: z.coerce.number().min(1).max(100).default(20),
  sort: z.string().optional()
})

export const Page = <T extends z.ZodTypeAny>(Item: T) => z.object({
  items: z.array(Item),
  page: z.number(),
  pageSize: z.number(),
  total: z.number()
})

export const ShiftPage = Page(Shift)