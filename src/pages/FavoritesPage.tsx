import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import PropertyCard from '../components/PropertyCard'
import Pagination from '../components/Pagination'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Paginated, Property } from '../types'

export default function FavoritesPage() {
    usePageTitle('المفضلة')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['favorites', page],
    queryFn: async () =>
      (await api.get<Paginated<Property>>('/favorites', { params: { page } })).data,
  })

  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">المفضلة</h1>
      {data && <p className="mb-6 mt-1 text-slate-500">العقارات اللي حفظتها ({data.meta.total})</p>}

      {isLoading && <p className="text-slate-500">جاري تحميل المفضلة...</p>}
      {isError && <p className="text-red-600">تعذّر تحميل المفضلة.</p>}

      {data && data.data.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <p className="mb-3 text-slate-600">ما عندك عقارات محفوظة بعد.</p>
          <Link to="/properties" className="font-bold text-emerald-700">
            تصفّح العقارات
          </Link>
        </div>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          <div className="mt-8">
            <Pagination page={page} totalPages={data.meta.totalPages} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  )
}