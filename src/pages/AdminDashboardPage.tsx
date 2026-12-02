import { useState } from 'react'
import AdminOverview from '../components/AdminOverview'
import AdminReview from '../components/AdminReview'
import AdminProperties from '../components/AdminProperties'
import AdminUsers from '../components/AdminUsers'
import AdminInquiries from '../components/AdminInquiries'
import { usePageTitle } from '../hooks/usePageTitle'
const ADMIN_TABS = [
  { value: 'overview', label: 'نظرة عامة' },
  { value: 'review', label: 'المراجعة' },
  { value: 'properties', label: 'كل العقارات' },
  { value: 'users', label: 'المستخدمون' },
  { value: 'inquiries', label: 'الاستفسارات' },
]
export default function AdminDashboardPage() {
    usePageTitle('لوحة الأدمن')
  const [tab, setTab] = useState('overview')

  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">لوحة الأدمن</h1>
          <div className="mt-6 flex flex-wrap gap-2">
        {ADMIN_TABS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setTab(item.value)}
            className={`rounded-full border px-4 py-2 text-sm font-bold ${
              tab === item.value
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      
      </div>
        
      <div className="mt-6">
        {tab === 'overview' && <AdminOverview />}
        {tab === 'review' && <AdminReview />}
        {tab === 'properties' && <AdminProperties />}
        {tab === 'users' && <AdminUsers />}
        {tab === 'inquiries' && <AdminInquiries />}
      </div>
    </div>
  )
}