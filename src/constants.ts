export const PROPERTY_TYPES = [
  { value: 'APARTMENT', label: 'شقة' },
  { value: 'VILLA', label: 'فيلا' },
  { value: 'HOUSE', label: 'بيت' },
  { value: 'LAND', label: 'أرض' },
  { value: 'OFFICE', label: 'مكتب' },
  { value: 'SHOP', label: 'محل' },
]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'oldest', label: 'الأقدم' },
  { value: 'price_asc', label: 'السعر: الأقل أولاً' },
  { value: 'price_desc', label: 'السعر: الأعلى أولاً' },
  { value: 'area_desc', label: 'المساحة: الأكبر أولاً' },
  { value: 'most_viewed', label: 'الأكثر مشاهدة' },
]
export const INQUIRY_STATUS_LABELS = {
  NEW: { label: 'جديد', className: 'bg-blue-100 text-blue-800' },
  READ: { label: 'مقروء', className: 'bg-amber-100 text-amber-800' },
  REPLIED: { label: 'تم الرد', className: 'bg-emerald-100 text-emerald-800' },
}
export const ROLE_LABELS = {
  USER: 'مستخدم',
  AGENT: 'وكيل عقاري',
  ADMIN: 'أدمن',
}
export const PROPERTY_STATUS_LABELS = {
  PENDING: { label: 'قيد المراجعة', className: 'bg-amber-100 text-amber-800' },
  ACTIVE: { label: 'نشط', className: 'bg-emerald-100 text-emerald-800' },
  REJECTED: { label: 'مرفوض', className: 'bg-red-100 text-red-800' },
  SOLD: { label: 'مباع', className: 'bg-slate-200 text-slate-700' },
  RENTED: { label: 'مؤجّر', className: 'bg-blue-100 text-blue-800' },
}

export const STATUS_TABS = [
  { value: '', label: 'الكل' },
  { value: 'ACTIVE', label: 'نشط' },
  { value: 'PENDING', label: 'قيد المراجعة' },
  { value: 'REJECTED', label: 'مرفوض' },
  { value: 'SOLD', label: 'مباع' },
  { value: 'RENTED', label: 'مؤجّر' },
]
export const INQUIRY_TABS = [
  { value: '', label: 'الكل' },
  { value: 'NEW', label: 'جديد' },
  { value: 'READ', label: 'مقروء' },
  { value: 'REPLIED', label: 'تم الرد' },
]
export const ROLE_OPTIONS = [
  { value: '', label: 'كل الأدوار' },
  { value: 'USER', label: 'مستخدم' },
  { value: 'AGENT', label: 'وكيل' },
  { value: 'ADMIN', label: 'أدمن' },
]