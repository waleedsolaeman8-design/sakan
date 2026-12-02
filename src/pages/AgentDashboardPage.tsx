import { Link } from 'react-router'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '../lib/api'
import Pagination from '../components/Pagination'
import { PROPERTY_STATUS_LABELS, STATUS_TABS } from '../constants'
import type { AgentStats, Paginated, Property } from '../types'
import { usePageTitle } from '../hooks/usePageTitle'
export default function AgentDashboardPage() {
    usePageTitle('لوحة الوكيل')
  const {
    data: stats,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['agent-stats'],
    queryFn: async () => (await api.get<AgentStats>('/agent/stats')).data,
  })
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const { data: properties, isLoading: propertiesLoading } = useQuery({
    queryKey: ['my-properties', status, page],
    queryFn: async () =>
      (
        await api.get<Paginated<Property>>('/agent/properties', {
          params: { status: status || undefined, page },
        })
      ).data,
  })
    const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => (await api.delete(`/properties/${id}`)).data,
    onSuccess: () => {
      toast.success('تم حذف العقار')
      queryClient.invalidateQueries({ queryKey: ['my-properties'] })
      queryClient.invalidateQueries({ queryKey: ['agent-stats'] })
    },
    onError: () => {
      toast.error('تعذّر حذف العقار، حاول مرة أخرى')
    },
  })

  function handleDelete(id: number) {
    if (window.confirm('هل أنت متأكد من حذف هذا العقار؟')) {
      deleteMutation.mutate(id)
    }
  }
    const statusMutation = useMutation({
    mutationFn: async (vars: { id: number; status: string }) =>
      (await api.patch(`/properties/${vars.id}/status`, { status: vars.status })).data,
    onSuccess: () => {
      toast.success('تم تحديث حالة العقار')
      queryClient.invalidateQueries({ queryKey: ['my-properties'] })
      queryClient.invalidateQueries({ queryKey: ['agent-stats'] })
    },
    onError: () => {
      toast.error('تعذّر تحديث الحالة')
    },
  })
  return (
    <div className="px-6 py-8 md:px-12">
            <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">لوحة الوكيل</h1>
               <div className="flex gap-2">
          <Link
            to="/agent/inquiries"
            className="rounded-xl border border-emerald-700 bg-white px-5 py-2.5 font-bold text-emerald-700"
          >
            الاستفسارات
          </Link>
          <Link
            to="/agent/properties/new"
            className="rounded-xl bg-emerald-700 px-5 py-2.5 font-bold text-white"
          >
            + إضافة عقار
          </Link>
        </div>
      </div>

      {isLoading && <p className="mt-4 text-slate-500">جاري تحميل الأرقام...</p>}
      {isError && <p className="mt-4 text-red-600">تعذّر تحميل الأرقام.</p>}

      {stats && (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { value: stats.totalListings, label: 'عقاراتي' },
            { value: stats.totalViews, label: 'المشاهدات' },
            { value: stats.totalFavorites, label: 'المفضلات' },
            { value: stats.newInquiries, label: 'استفسارات جديدة' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-center"
            >
              <div className="text-3xl font-extrabold text-emerald-700">
                {item.value.toLocaleString('en-US')}
              </div>
              <div className="text-sm text-slate-600">{item.label}</div>
            </div>
          ))}
        </div>
      )}
            <div className="mt-8 flex flex-wrap gap-2">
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
            {propertiesLoading && <p className="mt-4 text-slate-500">جاري تحميل عقاراتك...</p>}

      {properties && properties.data.length === 0 && (
        <p className="mt-4 text-slate-600">ما في عقارات بهالحالة.</p>
      )}

      {properties && properties.data.length > 0 && (
        <>
          <div className="mt-4 flex flex-col gap-3">
            {properties.data.map((property) => {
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
                      <p className="font-extrabold">{property.title}</p>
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
                    {property.status === 'REJECTED' && property.rejectionReason && (
                      <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        سبب الرفض: {property.rejectionReason}
                      </p>
                    )}
                      <div className="mt-2 flex gap-2">
                        <Link
  to={`/agent/properties/${property.id}/edit`}
  className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700"
>
  تعديل
</Link>
                        {property.status === 'ACTIVE' && (
  <>
    <button
      type="button"
      disabled={statusMutation.isPending}
      onClick={() => statusMutation.mutate({ id: property.id, status: 'SOLD' })}
      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700 disabled:opacity-60"
    >
      تم البيع
    </button>
    <button
      type="button"
      disabled={statusMutation.isPending}
      onClick={() => statusMutation.mutate({ id: property.id, status: 'RENTED' })}
      className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-bold text-violet-700 disabled:opacity-60"
    >
      تم التأجير
    </button>
  </>
)}
{(property.status === 'SOLD' || property.status === 'RENTED') && (
  <button
    type="button"
    disabled={statusMutation.isPending}
    onClick={() => statusMutation.mutate({ id: property.id, status: 'ACTIVE' })}
    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700 disabled:opacity-60"
  >
    إعادة التفعيل
  </button>
)}
                      <button
                        type="button"
                        onClick={() => handleDelete(property.id)}
                        disabled={deleteMutation.isPending}
                        className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-bold text-red-700 disabled:opacity-60"
                      >
                          حذف
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="mt-8">
            <Pagination page={page} totalPages={properties.meta.totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}