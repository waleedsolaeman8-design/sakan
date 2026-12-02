import PropertyForm from '../components/PropertyForm'
import { usePageTitle } from '../hooks/usePageTitle'
export default function AddPropertyPage() {
    usePageTitle('إضافة عقار')
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-3xl font-extrabold">إضافة عقار جديد</h1>
      <p className="mb-6 mt-1 text-slate-500">
        عبّي البيانات. العقار بيروح للمراجعة قبل ما يظهر للزوار.
      </p>
            <PropertyForm />
    </div>
  )
}