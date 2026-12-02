import { Link } from 'react-router'

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 px-4 py-10 text-slate-300 md:px-12">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <h2 className="text-3xl font-bold text-white">سَكَن</h2>
          <p className="mt-2">
            منصة عقارات أردنية لعرض الشقق والفلل والأراضي والمكاتب للبيع والإيجار.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/properties">العقارات</Link>
          <Link to="/agents">الوكلاء</Link>
          <Link to="/login">تسجيل الدخول</Link>
        </nav>
      </div>
      <p className="mt-8 border-t border-slate-700 pt-6 text-sm text-slate-400">
        © 2026 سَكَن. جميع الحقوق محفوظة.
      </p>
    </footer>
  )
}