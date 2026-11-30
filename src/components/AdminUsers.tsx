import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import useAuth from '../hooks/useAuth'
import { api } from '../lib/api'
import Pagination from './Pagination'
import { ROLE_OPTIONS } from '../constants'
import type { AdminUser, Paginated } from '../types'

export default function AdminUsers() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-users', search, role, page],
    queryFn: async () =>
      (
        await api.get<Paginated<AdminUser>>('/admin/users', {
          params: { search: search || undefined, role: role || undefined, page },
        })
      ).data,
  })
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: async (vars: { id: number; body: { role?: string; isActive?: boolean } }) =>
      (await api.patch(`/admin/users/${vars.id}`, vars.body)).data,
    onSuccess: () => {
      toast.success('تم تحديث المستخدم')
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
    },
    onError: () => {
      toast.error('تعذّر تحديث المستخدم')
    },
  })
  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSearch(searchInput)
          setPage(1)
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="ابحث بالاسم أو الإيميل..."
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            setPage(1)
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2"
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-xl bg-emerald-700 px-5 py-2 font-bold text-white">
          بحث
        </button>
      </form>

      {isLoading && <p className="mt-4 text-slate-500">جاري تحميل المستخدمين...</p>}
      {isError && <p className="mt-4 text-red-600">تعذّر تحميل المستخدمين.</p>}
      {data && data.data.length === 0 && <p className="mt-4 text-slate-600">ما في مستخدمين.</p>}

      {data && data.data.length > 0 && (
        <>
          <div className="mt-4 flex flex-col gap-3">
            {data.data.map((user) => (
              <article
                key={user.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex size-11 flex-none items-center justify-center rounded-full bg-emerald-100 font-extrabold text-emerald-700">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-extrabold">{user.name}</p>
                  <p className="text-sm text-slate-600">{user.email}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {user.isActive ? 'مفعّل' : 'معطّل'}
                </span>
                                <select
                  value={user.role}
                  disabled={user.id === currentUser?.id || updateMutation.isPending}
                  onChange={(e) =>
                    updateMutation.mutate({ id: user.id, body: { role: e.target.value } })
                  }
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm disabled:opacity-60"
                >
                  {ROLE_OPTIONS.filter((option) => option.value !== '').map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={user.id === currentUser?.id || updateMutation.isPending}
                  onClick={() =>
                    updateMutation.mutate({ id: user.id, body: { isActive: !user.isActive } })
                  }
                  className={`rounded-lg border px-3 py-1.5 text-sm font-bold disabled:opacity-60 ${
                    user.isActive
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {user.isActive ? 'تعطيل' : 'تفعيل'}
                </button>
              </article>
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