'use client'
import { useState } from 'react'
import { Button } from '@/components/atoms'
import { adminApi } from '@/lib/api'
import type { AdminRole } from '@/lib/types'

interface Props {
  creatorRole: AdminRole
  onClose:     () => void
  onCreated:   () => void
}

const ALL_ROLES: { value: AdminRole; label: string }[] = [
  { value: 'REVIEWER',    label: 'Revisor'     },
  { value: 'ADMIN',       label: 'Admin'       },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
]

export function CreateAdminModal({ creatorRole, onClose, onCreated }: Props) {
  const availableRoles = creatorRole === 'SUPER_ADMIN'
    ? ALL_ROLES
    : ALL_ROLES.filter((r) => r.value !== 'SUPER_ADMIN')
  const [fullName, setFullName] = useState('')
  const [email,    setEmail]    = useState('')
  const [role,     setRole]     = useState<AdminRole>('REVIEWER')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async () => {
    if (!fullName || !email || !password) {
      setError('Completa todos los campos')
      return
    }
    setError('')
    setLoading(true)
    try {
      await adminApi.create({ full_name: fullName, email, role, password })
      onCreated()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('409')) setError('Ya existe un operador con ese correo')
      else if (msg.includes('403')) setError('No tienes permiso para crear operadores')
      else setError('Algo salió mal. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-7 animate-db-modal-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-[22px] text-navy">Nuevo operador</h2>
          <button
            onClick={onClose}
            className="text-g2 hover:text-navy transition-colors bg-transparent border-none cursor-pointer text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
              Nombre completo
            </label>
            <input
              type="text"
              placeholder="María García"
              value={fullName}
              autoFocus
              onChange={(e) => { setFullName(e.target.value); setError('') }}
              className="w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
              Correo electrónico
            </label>
            <input
              type="email"
              placeholder="operador@pacta.co"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError('') }}
              className="w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
              Rol
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white cursor-pointer"
            >
              {availableRoles.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]"
            />
          </div>

          {error && <p className="text-[12px] text-warm">{error}</p>}
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" size="md" fullWidth onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="solid" size="md" fullWidth onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creando…' : 'Crear operador'}
          </Button>
        </div>
      </div>
    </div>
  )
}
