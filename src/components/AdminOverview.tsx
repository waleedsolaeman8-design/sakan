import { useQuery } from '@tanstack/react-query'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api } from '../lib/api'
import { PROPERTY_STATUS_LABELS } from '../constants'
import type { AdminStats, PropertyStatus } from '../types'

export default function AdminOverview() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get<AdminStats>('/admin/stats')).data,
  })

  if (isLoading) return <p className="text-slate-500">جاري تحميل الإحصائيات...</p>
  if (isError || !stats) return <p className="text-red-600">تعذّر تحميل الإحصائيات.</p>

   const boxes = [
    { value: stats.properties.total, label: 'إجمالي العقارات', color: 'text-emerald-700' },
    { value: stats.properties.pendingReview, label: 'بانتظار المراجعة', color: 'text-amber-600' },
    { value: stats.properties.featured, label: 'عقارات مميزة', color: 'text-emerald-700' },
    { value: stats.properties.totalViews, label: 'المشاهدات', color: 'text-emerald-700' },
    { value: stats.users.total, label: 'المستخدمون', color: 'text-emerald-700' },
    { value: stats.inquiries.total, label: 'الاستفسارات', color: 'text-emerald-700' },
  ]
  
  const statusData = Object.entries(stats.properties.byStatus).map(([key, count]) => ({
    name: PROPERTY_STATUS_LABELS[key as PropertyStatus]?.label ?? key,
    count,
  }))

    return (
    <>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {boxes.map((box) => (
        <div
          key={box.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 text-center"
        >
          <div className={`text-3xl font-extrabold ${box.color}`}>
            {box.value.toLocaleString('en-US')}
          </div>
          <div className="text-sm text-slate-600">{box.label}</div>
        </div>
            ))}
    </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-extrabold">أكثر المدن عقارات</h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats.topCities}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="nameAr" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="عدد العقارات" fill="#059669" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-extrabold">العقارات المضافة كل شهر</h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={stats.listingsPerMonth}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="count"
              name="عدد العقارات"
              stroke="#2563eb"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-extrabold">العقارات حسب الحالة</h2>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={statusData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" name="عدد العقارات" fill="#7c3aed" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    </>
  )
}