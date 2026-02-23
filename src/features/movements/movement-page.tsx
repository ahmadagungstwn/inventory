import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm, type Path } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { queryKeys } from '@/lib/query-keys'
import { createStockMovement, getLocations, getProducts, MockApiError } from '@/mocks/api'
import { movementFormSchema, toCreateMovementPayload, type MovementFormValues } from './movement-schema'

const categories = [
  { value: 'RESTOCK', label: 'Restock' },
  { value: 'TRANSFER', label: 'Transfer' },
  { value: 'OUTBOUND', label: 'Outbound (Sale/Export)' },
  { value: 'ADJUSTMENT', label: 'Adjustment (Damage/Loss)' },
] as const

export function MovementPage() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const productsQuery = useQuery({
    queryKey: queryKeys.products(),
    queryFn: () => getProducts({}),
  })
  const locationsQuery = useQuery({
    queryKey: queryKeys.locations,
    queryFn: getLocations,
  })

  const form = useForm<MovementFormValues>({
    resolver: zodResolver(movementFormSchema),
    defaultValues: {
      category: 'TRANSFER',
      productId: '',
      quantity: 1,
      referenceNo: '',
      fromLocationId: '',
      toLocationId: '',
      supplier: '',
      destination: '',
      adjustmentReason: 'DAMAGE',
      note: '',
    },
  })

  const mutation = useMutation({
    mutationFn: createStockMovement,
  })

  const category = form.watch('category')
  const quantity = form.watch('quantity')
  const fromLocationId = form.watch('fromLocationId')

  async function onSubmit(values: MovementFormValues) {
    form.clearErrors()
    try {
      const payload = toCreateMovementPayload(values)
      const result = await mutation.mutateAsync(payload)
      toast.success('Stock movement recorded.')
      await queryClient.invalidateQueries({ queryKey: queryKeys.dashboardSummary })
      await queryClient.invalidateQueries({ queryKey: queryKeys.products() })
      await queryClient.invalidateQueries({
        queryKey: queryKeys.productDetail(result.productId),
      })
      await queryClient.invalidateQueries({
        queryKey: queryKeys.productTimeline(result.productId),
      })
      navigate(`/products/${result.productId}`)
    } catch (error) {
      if (error instanceof MockApiError && error.fieldErrors) {
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          form.setError(field as Path<MovementFormValues>, { message })
        }
      }
      toast.error(error instanceof Error ? error.message : 'Unable to save movement.')
    }
  }

  const preview =
    category === 'RESTOCK'
      ? `Adds ${quantity || 0} unit(s) to destination location.`
      : category === 'TRANSFER'
        ? `Moves ${quantity || 0} unit(s) from source to destination.`
        : category === 'OUTBOUND'
          ? `Removes ${quantity || 0} unit(s) from source location for sale/export.`
          : `Adjusts ${quantity || 0} unit(s) out of source location with reason note.`

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Stock Adjustment"
        description="Record restock, transfer, outbound, or adjustment movements using ledger-safe validation."
      />

      <Card>
        <CardHeader>
          <CardTitle>Movement Form</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Category</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="productId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {productsQuery.data?.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.sku} - {product.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          value={field.value}
                          onChange={(event) =>
                            field.onChange(Number(event.target.value || 0))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="referenceNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference No.</FormLabel>
                      <FormControl>
                        <Input placeholder="Invoice, Transfer ID, or PO" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {(category === 'TRANSFER' ||
                category === 'OUTBOUND' ||
                category === 'ADJUSTMENT') && (
                <FormField
                  control={form.control}
                  name="fromLocationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From Location</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select source location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {locationsQuery.data?.map((location) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {(category === 'TRANSFER' || category === 'RESTOCK') && (
                <FormField
                  control={form.control}
                  name="toLocationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To Location</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select destination location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {locationsQuery.data
                            ?.filter((location) => location.id !== fromLocationId)
                            .map((location) => (
                              <SelectItem key={location.id} value={location.id}>
                                {location.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {category === 'RESTOCK' && (
                <FormField
                  control={form.control}
                  name="supplier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supplier</FormLabel>
                      <FormControl>
                        <Input placeholder="Supplier name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {category === 'OUTBOUND' && (
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destination (Customer/Invoice)</FormLabel>
                      <FormControl>
                        <Input placeholder="Customer name or destination details" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {category === 'ADJUSTMENT' && (
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="adjustmentReason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adjustment Reason</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select reason" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="DAMAGE">Damage/Loss</SelectItem>
                            <SelectItem value="RETURN">Customer Return</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="note"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reason Note</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={2}
                            placeholder="Describe why stock is being adjusted."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <div className="rounded-xl border bg-secondary/40 p-3">
                <p className="text-sm font-medium">Movement Preview</p>
                <p className="mt-1 text-sm text-muted-foreground">{preview}</p>
                <FormDescription>Validation enforces stock and required metadata.</FormDescription>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={mutation.isPending || productsQuery.isLoading || locationsQuery.isLoading}
                >
                  {mutation.isPending ? 'Saving...' : 'Record Movement'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
