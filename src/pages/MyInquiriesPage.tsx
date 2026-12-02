import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import Pagination from '../components/Pagination'
import { INQUIRY_STATUS_LABELS } from '../constants'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Inquiry, Paginated } from '../types'

export default function MyInquiriesPage() {
    usePageTitle('استفساراتي')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-inquiries', page],
    queryFn: async () =>
      (await api.get<Paginated<Inquiry>>('/inquiries/sent', { params: { page } })).data,
  })

  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">استفساراتي</h1>
      <p className="mb-6 mt-1 text-slate-500">الرسائل اللي أرسلتها للوكلاء</p>

      {isLoading && <p className="text-slate-500">جاري تحميل الاستفسارات...</p>}
      {isError && <p className="text-red-600">تعذّر تحميل الاستفسارات.</p>}

      {data && data.data.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="mb-3 text-slate-600">ما أرسلت أي استفسار بعد.</p>
          <Link to="/properties" className="font-bold text-emerald-700">
            تصفّح العقارات
          </Link>
        </div>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="flex flex-col gap-3">
            {data.data.map((inquiry) => {
              const status = INQUIRY_STATUS_LABELS[inquiry.status]
              return (
                <article
                  key={inquiry.id}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {inquiry.property.coverImage && (
                    <img
                      src={inquiry.property.coverImage}
                      alt=""
                      className="h-20 w-28 flex-none rounded-xl object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        to={`/properties/${inquiry.property.id}`}
                        className="font-extrabold"
                      >
                        {inquiry.property.title}
                      </Link>
                      <span
                        className={`flex-none rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">{inquiry.message}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(inquiry.createdAt).toLocaleDateString('ar-JO')}
                    </p>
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