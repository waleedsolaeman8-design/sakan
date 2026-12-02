import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'
export default function NotFoundPage() {
    usePageTitle('الصفحة غير موجودة')
  return (
    <div className="px-6 py-20 text-center">
      <p className="text-8xl font-extrabold text-emerald-700">404</p>
      <h1 className="mt-4 text-3xl font-extrabold">الصفحة غير موجودة</h1>
      <p className="mt-2 text-slate-600">الرابط اللي فتحته غلط أو العقار انحذف.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white"
      >
        العودة للرئيسية
      </Link>
    </div>
  )
}