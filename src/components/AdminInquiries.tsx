import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import Pagination from './Pagination'
import { INQUIRY_STATUS_LABELS, INQUIRY_TABS } from '../constants'
import type { Inquiry, Paginated } from '../types'

export default function AdminInquiries() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-inquiries', status, page],
    queryFn: async () =>
      (
        await api.get<Paginated<Inquiry>>('/admin/inquiries', {
          params: { status: status || undefined, page },
        })
      ).data,
  })

  return (
    <div>
      <div className="flex flex-wrap gap-2">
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