import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '../lib/api'
import Pagination from './Pagination'
import { PROPERTY_STATUS_LABELS, STATUS_TABS } from '../constants'
import type { Paginated, Property } from '../types'

export default function AdminProperties() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-properties', status, page],
    queryFn: async () =>
      (
        await api.get<Paginated<Property>>('/admin/properties', {
          params: { status: status || undefined, page },
        })
      ).data,
  })
  const queryClient = useQueryClient()

  const featuredMutation = useMutation({
    mutationFn: async (vars: { id: number; isFeatured: boolean }) =>
      (await api.patch(`/admin/properties/${vars.id}/featured`, { isFeatured: vars.isFeatured }))
        .data,
    onSuccess: (_data, vars) => {
      toast.success(vars.isFeatured ? 'تم تمييز العقار' : 'تم إلغاء التمييز')
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
    onError: () => {
      toast.error('تعذّر تحديث التمييز')
    },
  })
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatus(tab.value)
              setPage(1)
            }}
            className={`rounded-full border px-4 py-2 text-sm font-bold ${
              status === tab.value
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="mt-4 text-slate-500">جاري تحميل العقارات...</p>}
      {isError && <p className="mt-4 text-red-600">تعذّر تحميل العقارات.</p>}
      {data && data.data.length === 0 && (
        <p className="mt-4 text-slate-600">ما في عقارات بهالحالة.</p>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="mt-4 flex flex-col gap-3">
            {data.data.map((property) => {
              const statusInfo = PROPERTY_STATUS_LABELS[property.status]
              return (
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
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-extrabold">
                        {property.title}
                        {property.isFeatured && (
                          <span className="ms-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                            ⭐ مميز
                          </span>
                        )}
                      </p>
                      <span
                        className={`flex-none rounded-full px-3 py-1 text-xs font-bold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      {property.price.toLocaleString('en-US')} د.أ
                      {property.purpose === 'RENT' && ' شهرياً'} · {property.neighborhood}،{' '}
                      {property.city.nameAr}
                    </p>
                                        <div className="mt-2">
                      <button
                        type="button"
                        disabled={featuredMutation.isPending}
                        onClick={() =>
                          featuredMutation.mutate({
                            id: property.id,
                            isFeatured: !property.isFeatured,
                          })
                        }
                        className={`rounded-lg border px-3 py-1.5 text-sm font-bold disabled:opacity-60 ${
                          property.isFeatured
                            ? 'border-slate-300 bg-slate-50 text-slate-600'
                            : 'border-amber-200 bg-amber-50 text-amber-700'
                        }`}
                      >
                        {property.isFeatured ? 'إلغاء التمييز' : '⭐ تمييز العقار'}
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="mt-8">
            <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}