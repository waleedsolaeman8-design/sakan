import { useState } from 'react'
import { Link } from 'react-router'
import { House, Menu, X } from 'lucide-react'
import useAuth from '../hooks/useAuth'

export default function Header() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/', label: 'الرئيسية' },
    { to: '/properties', label: 'العقارات' },
    { to: '/agents', label: 'الوكلاء' },
    ...(user
      ? [
          { to: '/favorites', label: 'المفضلة' },
          { to: '/my-inquiries', label: 'استفساراتي' },
        ]
      : []),
    ...(user?.role === 'AGENT' ? [{ to: '/agent', label: 'لوحتي' }] : []),
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'لوحة الأدمن' }] : []),
  ]

  function handleLogout() {
    setOpen(false)
    logout()
  }

  return (
    <header className="border-b border-slate-200">
      <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-12 md:py-4">
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap text-2xl font-bold md:text-3xl"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <House />
          </span>
          سَكَن
        </Link>

        <nav className="hidden items-center gap-5 text-lg lg:flex xl:gap-8">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="whitespace-nowrap">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {user.avatarUrl && (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="size-10 rounded-full object-cover"
                />
              )}
              <Link to="/profile" className="whitespace-nowrap font-bold">
                {user.name}
              </Link>
              <button
                type="button"
                onClick={logout}
                className="whitespace-nowrap rounded-lg border border-slate-300 px-5 py-2.5 font-medium"
              >
                تسجيل الخروج
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="whitespace-nowrap rounded-lg border border-slate-300 px-5 py-2.5 font-medium"
              >
                تسجيل الدخول
              </Link>
              <Link
                to="/register"
                className="whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 font-bold text-white"
              >
                إنشاء حساب
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="القائمة"
          aria-expanded={open}
          className="flex size-10 items-center justify-center rounded-lg border border-slate-300 lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 lg:hidden">
          <nav className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="border-b border-slate-100 px-4 py-3 text-lg"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 p-4">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 font-bold"
                >
                  {user.avatarUrl && (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="size-10 rounded-full object-cover"
                    />
                  )}
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-300 py-2.5 font-medium"
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-300 py-2.5 text-center font-medium"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-emerald-700 py-2.5 text-center font-bold text-white"
                >
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}