export const librarianTokenKey = 'pustakain-librarian-token'

type ApiErrorPayload = {
  message?: string
  errors?: Record<string, string[]>
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const token = localStorage.getItem(librarianTokenKey)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`/api${path}`, { ...init, headers })
  const payload = await response.json() as ApiErrorPayload & T

  if (!response.ok) {
    const validationMessage = payload.errors ? Object.values(payload.errors).flat().join(' ') : ''
    throw new Error(validationMessage || payload.message || 'Permintaan gagal diproses.')
  }

  return payload
}
