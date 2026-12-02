import { useState } from 'react'
import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import PropertyCard from '../components/PropertyCard'
import Pagination from '../components/Pagination'
import type { AgentDetails, Paginated, Property } from '../types'
import { usePageTitle } from '../hooks/usePageTitle'
export default function AgentDetailsPage() {
    usePageTitle('تفاصيل الوكيل')
  const { id } = useParams()
  const [page, setPage] = useState(1)
  const {
    data: agent,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['agent', id],
    queryFn: async () => (await api.get<AgentDetails>(`/agents/${id}`)).data,
  })
  const { data: properties } = useQuery({
    queryKey: ['agent-properties', id, page],
    queryFn: async () =>
      (await api.get<Paginated<Property>>('/properties', { params: { agentId: id, page } })).data,
  })
  return (
    <div className="px-6 py-8 md:px-12">
      {isLoading && <p className="text-slate-500">جاري تحميل الوكيل...</p>}
      {isError && <p className="text-red-600">تعذّر تحميل الوكيل.</p>}

      {agent && (
        <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6">
          {agent.avatarUrl ? (
            <img
              src={agent.avatarUrl}
              alt={agent.name}
              className="size-24 flex-none rounded-full object-cover"
            />
          ) : (
            <div className="flex size-24 flex-none items-center justify-center rounded-full bg-emerald-100 text-3xl font-extrabold text-emerald-800">
              {agent.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold">{agent.name}</h1>
            {agent.bio && <p className="mt-1 text-slate-600">{agent.bio}</p>}
            {agent.phone && (
              <p dir="ltr" className="mt-1 text-right text-sm text-slate-600">
                {agent.phone}
              </p>
            )}
          </div>
        </div>
      )}
            {agent && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { value: agent.stats.active, label: 'نشط' },
            { value: agent.stats.sold, label: 'مباع' },
            { value: agent.stats.rented, label: 'مؤجّر' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center"
            >
              <div className="text-2xl font-extrabold text-emerald-700">{stat.value}</div>
              <div className="text-sm text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
            {properties && properties.data.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-extrabold">عقارات الوكيل</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {properties.data.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          <div className="mt-8">
            <Pagination
              page={page}
              totalPages={properties.meta.totalPages}
              onPageChange={setPage}
            />
          </div>
        </section>
      )}
    </div>
  )
}