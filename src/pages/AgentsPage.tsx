import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import Pagination from '../components/Pagination'
import type { Agent, Paginated } from '../types'
import { usePageTitle } from '../hooks/usePageTitle'
export default function AgentsPage() {
    usePageTitle('الوكلاء')
  const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
      queryKey: ['agents', page, search],
    queryFn: async () =>
      (
        await api.get<Paginated<Agent>>('/agents', {
          params: { page, search: search || undefined },
        })
      ).data,
  })
  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">الوكلاء العقاريون</h1>
            <input
        type="search"
        placeholder="ابحث باسم الوكيل..."
        value={search}
               onChange={(event) => {
          setSearch(event.target.value)
          setPage(1)
        }}
        className="mt-4 w-full max-w-sm rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
      />
      {isLoading && <p className="text-slate-500">جاري تحميل الوكلاء...</p>}
      {isError && <p className="text-red-600">تعذّر تحميل الوكلاء.</p>}
     {data && data.data.length === 0 && (
        <p className="mt-6 text-slate-600">ما في وكلاء مطابقين لبحثك.</p>
      )}
            {data && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((agent) => (
            <Link
              key={agent.id}
              to={`/agents/${agent.id}`}
              className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-center"
            >
                              {agent.avatarUrl ? (
                <img
                  src={agent.avatarUrl}
                  alt={agent.name}
                  className="size-18 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-18 items-center justify-center rounded-full bg-emerald-100 text-2xl font-extrabold text-emerald-800">
                  {agent.name.charAt(0)}
                </div>
              )}
              <p className="text-lg font-extrabold">{agent.name}
              </p>
                            {agent.phone && (
                <p dir="ltr" className="text-sm text-slate-600">
                  {agent.phone}
                </p>
              )}
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {agent.listingsCount} عقار
              </span>
            </Link>
          ))}
        </div>
      )}
            {data && (
        <div className="mt-8">
          <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
        </div>
      )}
    </div>
  )
}