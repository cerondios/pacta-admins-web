const OPERATOR_KEY = 'pacta_operator_token'

export function setOperatorCookie(token: string, seconds: number) {
  const expires = new Date(Date.now() + seconds * 1000).toUTCString()
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${OPERATOR_KEY}=${encodeURIComponent(token)}; expires=${expires}; path=/; SameSite=Lax${secure}`
}

export function getOperatorCookie(): string | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${OPERATOR_KEY}=`))
  return match ? decodeURIComponent(match.split('=')[1]) : null
}

export function clearOperatorCookie() {
  document.cookie = `${OPERATOR_KEY}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`
}
