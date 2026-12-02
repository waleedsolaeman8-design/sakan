import { useParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { PropertyDetails } from '../types'
import PropertyForm from '../components/PropertyForm'
import { usePageTitle } from '../hooks/usePageTitle'
export default function EditPropertyPage() {
  const { id } = useParams()

  const { data: property, isLoading, isError } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => (await api.get<PropertyDetails>(`/properties/${id}`)).data,
  })
  usePageTitle(property ? `تعديل: ${property.title}` : 'تعديل العقار')
  if (isLoading) return <p className="px-6 py-8 text-slate-500">جاري التحميل...</p>
  if (isError || !property) return <p className="px-6 py-8 text-red-600">تعذّر تحميل العقار.</p>

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-3xl font-extrabold">تعديل العقار</h1>
           <div className="mt-6">
        <PropertyForm property={property} />
      </div>
    </div>
  )
}