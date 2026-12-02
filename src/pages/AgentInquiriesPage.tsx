import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '../lib/api'
import Pagination from '../components/Pagination'
import { INQUIRY_STATUS_LABELS, INQUIRY_TABS } from '../constants'
import type { Inquiry, Paginated } from '../types'
import { usePageTitle } from '../hooks/usePageTitle'
export default function AgentInquiriesPage() {
    usePageTitle('استفسارات عقاراتي')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['agent-inquiries', status, page],
    queryFn: async () =>
      (
        await api.get<Paginated<Inquiry>>('/agent/inquiries', {
          params: { status: status || undefined, page },
        })
      ).data,
  })
    const queryClient = useQueryClient()

  const statusMutation = useMutation({
    mutationFn: async (vars: { id: number; status: string }) =>
      (await api.patch(`/agent/inquiries/${vars.id}`, { status: vars.status })).data,
    onSuccess: () => {
      toast.success('تم تحديث حالة الاستفسار')
      queryClient.invalidateQueries({ queryKey: ['agent-inquiries'] })
      queryClient.invalidateQueries({ queryKey: ['agent-stats'] })
    },
    onError: () => {
      toast.error('تعذّر تحديث الحالة')
    },
  })

  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">استفسارات عقاراتي</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {INQUIRY_TABS.map((tab) => (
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

      {isLoading && <p className="mt-4 text-slate-500">جاري تحميل الاستفسارات...</p>}
      {isError && <p className="mt-4 text-red-600">تعذّر تحميل الاستفسارات.</p>}

      {data && data.data.length === 0 && (
        <p className="mt-4 text-slate-600">ما في استفسارات بهالحالة.</p>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="mt-4 flex flex-col gap-3">
            {data.data.map((inquiry) => {
              const statusInfo = INQUIRY_STATUS_LABELS[inquiry.status]
              return (
                <article
                  key={inquiry.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-extrabold">{inquiry.name}</p>
                    <span
                      className={`flex-none rounded-full px-3 py-1 text-xs font-bold ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {inquiry.email} · {inquiry.phone}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">بخصوص: {inquiry.property.title}</p>
                  <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    {inquiry.message}
                  </p>
                                    <div className="mt-3 flex gap-2">
                    {inquiry.status === 'NEW' && (
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: inquiry.id, status: 'READ' })}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-bold text-blue-700 disabled:opacity-60"
                      >
                        تحديد كمقروء
                      </button>
                    )}
                    {inquiry.status !== 'REPLIED' && (
                      <button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: inquiry.id, status: 'REPLIED' })}
                        className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700 disabled:opacity-60"
                      >
                        تم الرد
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
          <div className="mt-6">
            <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}