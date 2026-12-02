import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { City, Stats, Paginated, Property } from '../types'
import { PROPERTY_TYPES } from '../constants'
import PropertyCard from '../components/PropertyCard'
import { usePageTitle } from '../hooks/usePageTitle'

export default function HomePage() {
  usePageTitle('الرئيسية')
  const [purpose, setPurpose] = useState('SALE')
  const [cityId, setCityId] = useState('')
  const [type, setType] = useState('')
  const navigate = useNavigate()

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => (await api.get<City[]>('/cities')).data,
  })

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => (await api.get<Stats>('/stats')).data,
  })

  const {
    data: featured,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['properties', 'featured'],
    queryFn: async () =>
      (
        await api.get<Paginated<Property>>('/properties', {
          params: { featured: true, limit: 4 },
        })
      ).data.data,
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams({ purpose })
    if (cityId) params.set('cityId', cityId)
    if (type) params.set('type', type)
    navigate(`/properties?${params}`)
  }

  const statItems = [
    { value: stats?.properties, label: 'عقار منشور' },
    { value: stats?.agents, label: 'وكيل عقاري' },
    { value: stats?.cities, label: 'مدن' },
    { value: stats?.closedDeals, label: 'صفقة مغلقة' },
  ]

  return (
    <>
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-700 to-teal-700 px-4 py-12 text-white md:px-12 md:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl">
            اعثر على بيتك القادم في الأردن
          </h1>
          <p className="text-base text-emerald-100 md:text-lg">
            شقق وفلل وأراضٍ ومكاتب ومحلات، للبيع أو للإيجار، في عمّان وكل المحافظات.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex w-full max-w-4xl flex-col gap-4 rounded-2xl bg-white p-4 text-slate-900 shadow-2xl md:p-5"
        >
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPurpose('SALE')}
              className={`flex-1 rounded-xl py-2.5 md:flex-none md:px-7 ${purpose === 'SALE' ? 'bg-emerald-700 font-bold text-white' : 'bg-slate-100 font-medium text-slate-700'}`}
            >
              للبيع
            </button>
            <button
              type="button"
              onClick={() => setPurpose('RENT')}
              className={`flex-1 rounded-xl py-2.5 md:flex-none md:px-7 ${purpose === 'RENT' ? 'bg-emerald-700 font-bold text-white' : 'bg-slate-100 font-medium text-slate-700'}`}
            >
              للإيجار
            </button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-medium text-slate-600">
              المدينة
              <select
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-base text-slate-900"
              >
                <option value="">كل المدن</option>
                {cities?.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.nameAr}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm font-medium text-slate-600">
              نوع العقار
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-base text-slate-900"
              >
                <option value="">كل الأنواع</option>
                {PROPERTY_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-700 py-3 text-lg font-bold text-white md:w-auto md:px-10"
            >
              ابحث
            </button>
          </div>
        </form>
      </section>

      <section className="border-b border-slate-200 bg-slate-50 px-4 py-10 md:px-12">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 md:grid-cols-4">
          {statItems.map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1 text-center">
              <span className="text-3xl font-extrabold text-emerald-700 md:text-4xl">
                {item.value ?? '-'}
              </span>
              <span className="text-slate-600">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-7 px-4 pb-6 pt-12 md:px-12 md:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-2xl font-extrabold md:text-3xl">عقارات مميزة</h2>
            <p className="text-slate-600">اختيارات الفريق من أفضل العروض المنشورة.</p>
          </div>
          <Link to="/properties?featured=true" className="font-bold text-emerald-700">
            عرض الكل
          </Link>
        </div>

        {isLoading && <p className="text-slate-500">جاري تحميل العقارات...</p>}
        {isError && <p className="text-red-600">تعذّر تحميل العقارات، حاول مرة أخرى.</p>}
        {featured?.length === 0 && <p className="text-slate-500">لا توجد عقارات مميزة حالياً.</p>}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured?.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-7 px-4 pb-6 pt-12 md:px-12">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-2xl font-extrabold md:text-3xl">تصفح حسب المدينة</h2>
          <p className="text-slate-600">اختر مدينتك وشاهد العقارات المنشورة فيها.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
          {cities?.map((city) => (
            <Link
              key={city.id}
              to={`/properties?cityId=${city.id}`}
              className="relative flex h-40 flex-col justify-end overflow-hidden rounded-2xl bg-emerald-900 p-4 text-white"
            >
              <img
                src={city.imageUrl}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="relative text-xl font-extrabold">{city.nameAr}</span>
              <span className="relative text-sm text-emerald-100">{city.propertiesCount} عقار</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-4 mb-8 mt-12 flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-emerald-50 p-6 md:mx-12 md:p-10">
        <div className="flex max-w-xl flex-col gap-2">
          <h2 className="text-2xl font-extrabold text-emerald-950 md:text-3xl">
            هل أنت وكيل عقاري؟
          </h2>
          <p className="leading-relaxed text-slate-700">
            أنشئ حساب وكيل، وانشر إعلاناتك، واستقبل استفسارات العملاء، وتابع إحصائياتك من لوحة تحكم
            خاصة بك.
          </p>
        </div>
        <Link
          to="/register"
          className="rounded-xl bg-emerald-700 px-8 py-3.5 text-lg font-bold text-white"
        >
          ابدأ كوكيل
        </Link>
      </section>
    </>
  )
}