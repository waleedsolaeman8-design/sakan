import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { api } from '../lib/api'
import useAuth from '../hooks/useAuth'
import { ROLE_LABELS } from '../constants'
import {
  profileSchema,
  passwordSchema,
  type ProfileFormValues,
  type PasswordFormValues,
} from '../lib/schemas'
import { usePageTitle } from '../hooks/usePageTitle'
import type { User } from '../types'
export default function ProfilePage() {
    usePageTitle('الملف الشخصي')
    const { user, updateUser } = useAuth()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      bio: user?.bio ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: async (values: ProfileFormValues) =>
      (await api.patch<User>('/auth/me', values)).data,
    onSuccess: (updated) => {
      updateUser(updated)
      toast.success('تم حفظ التغييرات')
    },
    onError: () => {
      toast.error('تعذّر حفظ التغييرات، حاول مرة أخرى')
    },
  })

  function onSubmit(values: ProfileFormValues) {
    mutation.mutate(values)
  }
    const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  })

  const passwordMutation = useMutation({
    mutationFn: async (values: PasswordFormValues) =>
      (await api.patch('/auth/me/password', values)).data,
    onSuccess: () => {
      toast.success('تم تغيير كلمة المرور')
      passwordForm.reset()
    },
    onError: () => {
      toast.error('كلمة المرور الحالية غير صحيحة')
    },
  })

  function onPasswordSubmit(values: PasswordFormValues) {
    passwordMutation.mutate(values)
  }

  if (!user) return null
  return (
    <div className="px-6 py-8 md:px-12">
      <h1 className="text-3xl font-extrabold">حسابي</h1>
      <p className="mb-6 mt-1 text-slate-500">عدّل بياناتك وغيّر كلمة المرور</p>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-extrabold">بياناتي</h2>
          <div className="flex items-center gap-3">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                className="size-14 flex-none rounded-full object-cover"
              />
            ) : (
              <div className="flex size-14 flex-none items-center justify-center rounded-full bg-emerald-100 text-xl font-extrabold text-emerald-800">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="flex flex-col gap-1">
              <p dir="ltr" className="text-right font-bold">
                {user.email}
              </p>
              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 flex flex-col gap-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-bold">
                الاسم الكامل
              </label>
              <input
                id="name"
                type="text"
                {...register('name')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">
                رقم الهاتف
              </label>
              <input
                id="phone"
                type="tel"
                dir="ltr"
                {...register('phone')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
              />
              {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
            </div>

            <div>
              <label htmlFor="bio" className="mb-1.5 block text-sm font-bold">
                نبذة عنّي
              </label>
              <textarea
                id="bio"
                rows={3}
                {...register('bio')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
              />
              {errors.bio && <p className="mt-1 text-sm text-red-600">{errors.bio.message}</p>}
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="rounded-xl bg-emerald-700 py-3 font-extrabold text-white disabled:opacity-60"
            >
              {mutation.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </form>
        </section>
                <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-extrabold">تغيير كلمة المرور</h2>
          <form
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div>
              <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-bold">
                كلمة المرور الحالية
              </label>
              <input
                id="currentPassword"
                type="password"
                dir="ltr"
                {...passwordForm.register('currentPassword')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
              />
              {passwordForm.formState.errors.currentPassword && (
                <p className="mt-1 text-sm text-red-600">
                  {passwordForm.formState.errors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="newPassword" className="mb-1.5 block text-sm font-bold">
                كلمة المرور الجديدة
              </label>
              <input
                id="newPassword"
                type="password"
                dir="ltr"
                {...passwordForm.register('newPassword')}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
              />
              {passwordForm.formState.errors.newPassword && (
                <p className="mt-1 text-sm text-red-600">
                  {passwordForm.formState.errors.newPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={passwordMutation.isPending}
              className="rounded-xl bg-slate-900 py-3 font-extrabold text-white disabled:opacity-60"
            >
              {passwordMutation.isPending ? 'جاري التغيير...' : 'تغيير كلمة المرور'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}