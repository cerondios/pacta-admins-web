'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/atoms'
import { adminAuthApi } from '@/lib/api'
import { getOperatorCookie, setOperatorCookie } from '@/lib/cookies'

function isTokenValid(token: string): boolean {
  try {
    const b64    = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64.padEnd(b64.length + (4 - b64.length % 4) % 4, '=')
    const { exp } = JSON.parse(atob(padded))
    return typeof exp === 'number' && exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function LoginForm() {
  const router = useRouter()

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  useEffect(() => {
    const token = getOperatorCookie()
    if (token && isTokenValid(token)) {
      router.replace('/dashboard')
    }
  }, [router])

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Completa todos los campos')
      return
    }
    setError('')
    setLoading(true)
    try {
      const { access_token, expires_in } = await adminAuthApi.login(email, password)
      setOperatorCookie(access_token, expires_in)
      router.push('/dashboard')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('401') || msg.includes('403')) {
        setError('Credenciales incorrectas')
      } else {
        setError('Algo salió mal. Intenta de nuevo.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-[390px]">
      <h1 className="font-serif text-[26px] text-navy mb-1">Panel de operadores</h1>
      <p className="text-[13px] text-g1 mb-7">
        Acceso exclusivo para administradores de Pacta.
      </p>

      <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
        Correo electrónico
      </label>
      <input
        type="email"
        placeholder="admin@pacta.co"
        value={email}
        autoFocus
        onChange={(e) => { setEmail(e.target.value); setError('') }}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        className={`w-full px-3.5 py-3 rounded-[10px] border-[1.5px] text-sm text-navy bg-g4 outline-none transition-all
          focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]
          ${error ? 'border-warm' : 'border-g3'} mb-4`}
      />

      <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
        Contraseña
      </label>
      <input
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => { setPassword(e.target.value); setError('') }}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        className={`w-full px-3.5 py-3 rounded-[10px] border-[1.5px] text-sm text-navy bg-g4 outline-none transition-all
          focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]
          ${error ? 'border-warm' : 'border-g3'}`}
      />
      {error && <p className="text-[11px] text-warm mt-1.5">{error}</p>}

      <Button
        variant="solid" size="lg" fullWidth
        disabled={loading}
        onClick={handleSubmit}
        className="mt-5"
      >
        {loading ? 'Ingresando…' : 'Ingresar →'}
      </Button>
    </div>
  )
}
