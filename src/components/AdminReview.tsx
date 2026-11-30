import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '../lib/api'
import Pagination from './Pagination'
import type { Paginated, Property } from '../types'

export default function AdminReview() {
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-review', page],
    queryFn: async () =>
      (
        await api.get<Paginated<Property>>('/admin/properties', {
          params: { status: 'PENDING', page },
        })
      ).data,
  })
    const queryClient = useQueryClient()

  const approveMutation = useMutation({
    mutationFn: async (id: number) => (await api.post(`/admin/properties/${id}/approve`)).data,
    onSuccess: () => {
      toast.success('تمت الموافقة على العقار')
      queryClient.invalidateQueries({ queryKey: ['admin-review'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
    onError: () => {
      toast.error('تعذّرت الموافقة، حاول مرة أخرى')
    },
  })
    const [rejectingId, setRejectingId] = useState<number | null>(null)
  const [reason, setReason] = useState('')
  const reasonLength = reason.trim().length
  const reasonValid = reasonLength >= 5 && reasonLength <= 500

  const rejectMutation = useMutation({
    mutationFn: async (vars: { id: number; reason: string }) =>
      (await api.post(`/admin/properties/${vars.id}/reject`, { reason: vars.reason })).data,
    onSuccess: () => {
      toast.success('تم رفض العقار')
      setRejectingId(null)
      setReason('')
      queryClient.invalidateQueries({ queryKey: ['admin-review'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
    onError: () => {
      toast.error('تعذّر رفض العقار، حاول مرة أخرى')
    },
  })

  if (isLoading) return <p className="text-slate-500">جاري تحميل العقارات...</p>
  if (isError || !data) return <p className="text-red-600">تعذّر تحميل العقارات.</p>
  if (data.data.length === 0) return <p className="text-slate-600">ما في عقارات بانتظار المراجعة 🎉</p>

    return (
    <div>
      <div className="flex flex-col gap-3">
        {data.data.map((property) => (
          <article
            key={property.id}
            className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"
          >
            {property.coverImage && (
              <img
                src={property.coverImage}
                alt=""
                className="h-20 w-28 flex-none rounded-xl object-cover"
              />
            )}
            <div className="flex flex-1 flex-col gap-1">
              <p className="font-extrabold">{property.title}</p>
              <p className="text-sm text-slate-600">
                {property.price.toLocaleString('en-US')} د.أ
                {property.purpose === 'RENT' && ' شهرياً'} · {property.neighborhood}،{' '}
                {property.city.nameAr}
              </p>
                            <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={approveMutation.isPending}
                  onClick={() => approveMutation.mutate(property.id)}
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700 disabled:opacity-60"
                >
                  ✓ موافقة
                </button>
                                <button
                  type="button"
                  onClick={() => setRejectingId(property.id)}
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700"
                >
                  ✕ رفض
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-8">
        <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
      </div>
            {rejectingId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5">
            <h2 className="text-xl font-extrabold">رفض العقار</h2>
            <p className="mt-1 text-sm text-slate-600">اكتب سبب الرفض ليظهر للوكيل</p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              maxLength={500}
              className="mt-3 w-full rounded-xl border border-slate-300 p-3"
            />
            <p className="mt-1 text-xs text-slate-500">
              {reasonLength} / 500 (الحد الأدنى 5 أحرف)
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={!reasonValid || rejectMutation.isPending}
                onClick={() => rejectMutation.mutate({ id: rejectingId, reason: reason.trim() })}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {rejectMutation.isPending ? 'جاري الرفض...' : 'تأكيد الرفض'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectingId(null)
                  setReason('')
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}