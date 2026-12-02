import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { api } from '../lib/api'
import { propertySchema, type PropertyFormValues } from '../lib/schemas'
import type { Amenity, City, PropertyDetails, UploadResult } from '../types'

export default function PropertyForm({ property }: { property?: PropertyDetails }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: property
      ? ({
          title: property.title,
          description: property.description,
          type: property.type,
          purpose: property.purpose,
          cityId: property.city.id,
          neighborhood: property.neighborhood,
          price: property.price,
          area: property.area,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          furnished: property.furnished,
          amenityIds: property.amenities.map((a) => a.id),
          images: property.images,
        } as PropertyFormValues)
      : { furnished: false, amenityIds: [], images: [], bedrooms: 0, bathrooms: 0 },
  })

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => (await api.get<City[]>('/cities')).data,
  })
  const { data: amenities } = useQuery({
    queryKey: ['amenities'],
    queryFn: async () => (await api.get<Amenity[]>('/amenities')).data,
  })

  const selectedAmenityIds = watch('amenityIds')
  const isLand = watch('type') === 'LAND'

  function toggleAmenity(id: number) {
    const next = selectedAmenityIds.includes(id)
      ? selectedAmenityIds.filter((amenityId) => amenityId !== id)
      : [...selectedAmenityIds, id]
    setValue('amenityIds', next)
  }

  const images = watch('images')

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append('file', file)
      return (await api.post<UploadResult>('/uploads/image', formData)).data
    },
    onSuccess: (result) => {
      setValue('images', [...getValues('images'), result.url], { shouldValidate: true })
    },
    onError: () => {
      toast.error('تعذّر رفع الصورة (jpeg أو png أو webp، حتى 5MB)')
    },
  })

  function handleFiles(files: FileList | null) {
    if (!files) return
    Array.from(files).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`الصورة ${file.name} أكبر من 5MB`)
        return
      }
      uploadMutation.mutate(file)
    })
  }

  function removeImage(url: string) {
    setValue(
      'images',
      getValues('images').filter((imageUrl) => imageUrl !== url),
      { shouldValidate: true },
    )
  }

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const createMutation = useMutation({
    mutationFn: async (values: PropertyFormValues) =>
      property
        ? (await api.patch(`/properties/${property.id}`, values)).data
        : (await api.post('/properties', values)).data,
    onSuccess: () => {
      toast.success(property ? 'تم حفظ التعديلات' : 'تم إرسال العقار للمراجعة')
      queryClient.invalidateQueries({ queryKey: ['property'] })
      queryClient.invalidateQueries({ queryKey: ['my-properties'] })
      queryClient.invalidateQueries({ queryKey: ['agent-stats'] })
      navigate('/agent')
    },
    onError: () => {
      toast.error('تعذّر حفظ العقار، تأكد من البيانات وحاول مرة أخرى')
    },
  })

  function onSubmit(values: PropertyFormValues) {
    createMutation.mutate(isLand ? { ...values, bedrooms: 0, bathrooms: 0 } : values)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div>
        <label htmlFor="title" className="mb-1.5 block text-sm font-bold">
          عنوان العقار
        </label>
        <input
          id="title"
          type="text"
          {...register('title')}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-bold">
          الوصف
        </label>
        <textarea
          id="description"
          rows={5}
          {...register('description')}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="neighborhood" className="mb-1.5 block text-sm font-bold">
          الحي / المنطقة
        </label>
        <input
          id="neighborhood"
          type="text"
          placeholder="مثال: خلدا"
          {...register('neighborhood')}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
        />
        {errors.neighborhood && (
          <p className="mt-1 text-sm text-red-600">{errors.neighborhood.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="type" className="mb-1.5 block text-sm font-bold">
            نوع العقار
          </label>
          <select
            id="type"
            {...register('type')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 outline-none focus:border-emerald-700"
          >
            <option value="">اختر...</option>
            <option value="APARTMENT">شقة</option>
            <option value="VILLA">فيلا</option>
            <option value="HOUSE">بيت</option>
            <option value="LAND">أرض</option>
            <option value="OFFICE">مكتب</option>
            <option value="SHOP">محل</option>
          </select>
          {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
        </div>

        <div>
          <label htmlFor="purpose" className="mb-1.5 block text-sm font-bold">
            الغرض
          </label>
          <select
            id="purpose"
            {...register('purpose')}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 outline-none focus:border-emerald-700"
          >
            <option value="">اختر...</option>
            <option value="SALE">للبيع</option>
            <option value="RENT">للإيجار</option>
          </select>
          {errors.purpose && (
            <p className="mt-1 text-sm text-red-600">{errors.purpose.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="cityId" className="mb-1.5 block text-sm font-bold">
          المدينة
        </label>
        <select
          id="cityId"
          {...register('cityId', { valueAsNumber: true })}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 outline-none focus:border-emerald-700"
        >
          <option value="">اختر...</option>
          {cities?.map((city) => (
            <option key={city.id} value={city.id}>
              {city.nameAr}
            </option>
          ))}
        </select>
        {errors.cityId && <p className="mt-1 text-sm text-red-600">{errors.cityId.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="price" className="mb-1.5 block text-sm font-bold">
            السعر (د.أ)
          </label>
          <input
            id="price"
            type="number"
            min={0}
            dir="ltr"
            {...register('price', { valueAsNumber: true })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
          />
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
        </div>

        <div>
          <label htmlFor="area" className="mb-1.5 block text-sm font-bold">
            المساحة (م²)
          </label>
          <input
            id="area"
            type="number"
            min={0}
            dir="ltr"
            {...register('area', { valueAsNumber: true })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
          />
          {errors.area && <p className="mt-1 text-sm text-red-600">{errors.area.message}</p>}
        </div>
      </div>

      {!isLand && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="bedrooms" className="mb-1.5 block text-sm font-bold">
              غرف النوم
            </label>
            <input
              id="bedrooms"
              type="number"
              min={0}
              dir="ltr"
              {...register('bedrooms', { valueAsNumber: true })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
            />
            {errors.bedrooms && (
              <p className="mt-1 text-sm text-red-600">{errors.bedrooms.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="bathrooms" className="mb-1.5 block text-sm font-bold">
              الحمامات
            </label>
            <input
              id="bathrooms"
              type="number"
              min={0}
              dir="ltr"
              {...register('bathrooms', { valueAsNumber: true })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-3 outline-none focus:border-emerald-700"
            />
            {errors.bathrooms && (
              <p className="mt-1 text-sm text-red-600">{errors.bathrooms.message}</p>
            )}
          </div>
        </div>
      )}

      <label className="flex items-center gap-3 text-sm font-bold">
        <input
          type="checkbox"
          {...register('furnished')}
          className="size-5 accent-emerald-700"
        />
        العقار مفروش
      </label>

      <div>
        <p className="mb-1.5 text-sm font-bold">المرافق</p>
        <div className="flex flex-wrap gap-2">
          {amenities?.map((amenity) => {
            const selected = selectedAmenityIds.includes(amenity.id)
            return (
              <button
                key={amenity.id}
                type="button"
                onClick={() => toggleAmenity(amenity.id)}
                className={`rounded-full border px-4 py-2 text-sm font-bold ${
                  selected
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                {amenity.nameAr}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-sm font-bold">الصور (أول صورة هي الغلاف)</p>
        <div className="flex flex-wrap gap-3">
          {images.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="h-20 w-28 rounded-xl object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                aria-label="حذف الصورة"
                className="absolute -start-2 -top-2 flex size-6 items-center justify-center rounded-full bg-red-500 text-sm font-bold text-white"
              >
                ×
              </button>
            </div>
          ))}

          <label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-400 text-center text-xs font-bold text-slate-600">
            {uploadMutation.isPending ? 'جاري الرفع...' : '+ ارفع صورة'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              onChange={(event) => {
                handleFiles(event.target.files)
                event.target.value = ''
              }}
            />
          </label>
        </div>
        {errors.images && <p className="mt-1 text-sm text-red-600">{errors.images.message}</p>}
      </div>

      <button
        type="submit"
        disabled={createMutation.isPending}
        className="rounded-xl bg-emerald-700 py-3 font-extrabold text-white disabled:opacity-60"
      >
        {createMutation.isPending ? 'جاري الحفظ...' : property ? 'حفظ التعديلات' : 'نشر العقار'}
      </button>
    </form>
  )
}