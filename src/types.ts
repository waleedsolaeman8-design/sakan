export type City = {
  id: number
  nameAr: string
  nameEn: string
  slug: string
  imageUrl: string
  propertiesCount: number
}

export type Stats = {
  properties: number
  agents: number
  cities: number
  closedDeals: number
}

export type Property = {
  id: number
  title: string
  type: string
  purpose: string
  price: number
  area: number
  bedrooms: number
  bathrooms: number
  furnished: boolean
  neighborhood: string
  coverImage: string
  isFeatured: boolean
  isFavorite: boolean
  status: PropertyStatus
  rejectionReason: string | null
  city: { id: number; nameAr: string }
}
export type Paginated<T> = {
  data: T[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
export type Amenity = {
  id: number
  nameAr: string
  nameEn: string
  icon: string
}

export type PropertyDetails = Property & {
  description: string
  images: string[]
  floor: number | null
  yearBuilt: number | null
  address: string | null
  amenities: Amenity[]
  agent: {
    id: number
    name: string
    phone: string
    avatarUrl: string | null
    email: string
    bio: string
    listingsCount: number
  }
}

export type Role = 'USER' | 'AGENT' | 'ADMIN'

export type User = {
  id: number
  name: string
  email: string
  phone: string | null
  avatarUrl: string | null
  bio: string | null
  role: Role
}

export type AuthResponse = {
  accessToken: string
  user: User
}
export type Agent = {
  id: number
  name: string
  phone: string | null
  avatarUrl: string | null
  email: string
  bio: string | null
  listingsCount: number
}
export type AgentDetails = Agent & {
  stats: {
    active: number
    sold: number
    rented: number
  }
}
export type InquiryStatus = 'NEW' | 'READ' | 'REPLIED'

export type Inquiry = {
  id: number
  name: string
  email: string
  phone: string
  message: string
  status: InquiryStatus
  createdAt: string
  property: {
    id: number
    title: string
    coverImage: string | null
  }
}
export type AgentStats = {
  totalListings: number
  totalViews: number
  totalFavorites: number
  totalInquiries: number
  newInquiries: number
}
export type PropertyStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SOLD' | 'RENTED'
export type UploadResult = {
  url: string
  key: string
  size: number
  mimeType: string
}
export type AdminStats = {
  users: { total: number; active: number; inactive: number; newLast30Days: number }
  properties: {
    total: number
    pendingReview: number
    featured: number
    totalViews: number
    byStatus: Record<string, number>
    byType: Record<string, number>
  }
  inquiries: { total: number }
  topCities: { id: number; nameAr: string; count: number }[]
  listingsPerMonth: { month: string; count: number }[]
}
export type AdminUser = User & {
  isActive: boolean
  createdAt: string
}