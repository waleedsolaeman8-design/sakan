export function homeFor(role: string) {
  if (role === 'ADMIN') return '/admin'
  if (role === 'AGENT') return '/agent'
  return '/'
}