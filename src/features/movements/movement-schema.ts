import { z } from 'zod'
import type { CreateMovementPayload } from '@/types/domain'

export const movementFormSchema = z
  .object({
    category: z.enum(['RESTOCK', 'TRANSFER', 'OUTBOUND', 'ADJUSTMENT']),
    productId: z.string().min(1, 'Select a product.'),
    quantity: z.number().positive('Quantity must be greater than zero.'),
    fromLocationId: z.string().optional(),
    toLocationId: z.string().optional(),
    supplier: z.string().optional(),
    destination: z.string().optional(),
    referenceNo: z.string().min(1, 'Reference is required.'),
    adjustmentReason: z.enum(['DAMAGE', 'RETURN']).optional(),
    note: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.category === 'RESTOCK') {
      if (!value.toLocationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['toLocationId'],
          message: 'Destination location is required.',
        })
      }
      if (!value.supplier?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['supplier'],
          message: 'Supplier is required for restock.',
        })
      }
    }

    if (value.category === 'TRANSFER') {
      if (!value.fromLocationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fromLocationId'],
          message: 'Source location is required.',
        })
      }
      if (!value.toLocationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['toLocationId'],
          message: 'Destination location is required.',
        })
      }
      if (
        value.fromLocationId &&
        value.toLocationId &&
        value.fromLocationId === value.toLocationId
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['toLocationId'],
          message: 'Destination must differ from source.',
        })
      }
    }

    if (value.category === 'OUTBOUND') {
      if (!value.fromLocationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fromLocationId'],
          message: 'Source location is required.',
        })
      }
      if (!value.destination?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['destination'],
          message: 'Destination or customer is required.',
        })
      }
    }

    if (value.category === 'ADJUSTMENT') {
      if (!value.fromLocationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['fromLocationId'],
          message: 'Source location is required.',
        })
      }
      if (!value.note?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['note'],
          message: 'Reason note is required for adjustment.',
        })
      }
      if (!value.adjustmentReason) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['adjustmentReason'],
          message: 'Adjustment reason is required.',
        })
      }
    }
  })

export type MovementFormValues = z.infer<typeof movementFormSchema>

export function toCreateMovementPayload(
  values: MovementFormValues,
): CreateMovementPayload {
  if (values.category === 'RESTOCK') {
    return {
      category: 'RESTOCK',
      productId: values.productId,
      quantity: values.quantity,
      toLocationId: values.toLocationId ?? '',
      supplier: values.supplier?.trim() ?? '',
      referenceNo: values.referenceNo.trim(),
    }
  }

  if (values.category === 'TRANSFER') {
    return {
      category: 'TRANSFER',
      productId: values.productId,
      quantity: values.quantity,
      fromLocationId: values.fromLocationId ?? '',
      toLocationId: values.toLocationId ?? '',
      referenceNo: values.referenceNo.trim(),
    }
  }

  if (values.category === 'OUTBOUND') {
    return {
      category: 'OUTBOUND',
      productId: values.productId,
      quantity: values.quantity,
      fromLocationId: values.fromLocationId ?? '',
      destination: values.destination?.trim() ?? '',
      referenceNo: values.referenceNo.trim(),
    }
  }

  return {
    category: 'ADJUSTMENT',
    productId: values.productId,
    quantity: values.quantity,
    fromLocationId: values.fromLocationId ?? '',
    reason: values.adjustmentReason ?? 'DAMAGE',
    note: values.note?.trim() ?? '',
    referenceNo: values.referenceNo.trim(),
  }
}
