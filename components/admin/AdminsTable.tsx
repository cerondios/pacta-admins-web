'use client'
import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/api'
import { Button } from '@/components/atoms'
import { CreateAdminModal } from './CreateAdminModal'
import type { AdminMember, AdminRole, AdminStatus } from '@/lib/types'

interface Props {
  role:       AdminRole
  operatorId: string
}

const ROLE_STYLE: Record<AdminRole, string> = {
  SUPER_ADMIN: 'bg-navy text-white',
  ADMIN:       'bg-blue-100 text-blue-700',
  REVIEWER:    'bg-teal-xl text-teal',
}

const ROLE_LABEL: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN:       'Admin',
  REVIEWER:    'Revisor',
}

const STATUS_STYLE: Record<AdminStatus, string> = {
  ACTIVE:    'bg-success-l text-success',
  SUSPENDED: 'bg-danger-l text-danger',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function AdminsTable({ role, operatorId }: Props) {
  const [admins,    setAdmins]    = useState<AdminMember[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')
  const [showModal, setShowModal] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setAdmins(await adminApi.listAll())
    } catch {
      setError('No se pudo cargar la lista de operadores')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [operatorId])

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-serif text-[26px] text-navy">Operadores</h1>
          <p className="text-[13px] text-g1 mt-0.5">{admins.length} operadores registrados</p>
        </div>
        {(role === 'SUPER_ADMIN' || role === 'ADMIN') && (
          <Button variant="solid" size="sm" onClick={() => setShowModal(true)}>
            + Nuevo operador
          </Button>
        )}
      </div>

      {loading && (
        <div className="text-center py-16 text-g2 text-sm">Cargando…</div>
      )}

      {error && (
        <div className="bg-danger-l text-danger text-sm rounded-xl px-4 py-3">{error}</div>
      )}

      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-g3 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-g3">
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Nombre</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Correo</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Rol</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Estado</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Creado</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-g2">Sin operadores aún</td>
                </tr>
              )}
              {admins.map((a) => (
                <tr key={a.id} className="border-b border-g3 last:border-0 hover:bg-g4 transition-colors">
                  <td className="px-5 py-3.5 font-medium text-navy">{a.full_name}</td>
                  <td className="px-5 py-3.5 text-g1">{a.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[10px] font-bold uppercase tracking-[.4px] px-2.5 py-1 rounded-full ${ROLE_STYLE[a.role]}`}>
                      {ROLE_LABEL[a.role]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-[10px] font-bold uppercase tracking-[.4px] px-2.5 py-1 rounded-full ${STATUS_STYLE[a.status]}`}>
                      {a.status === 'ACTIVE' ? 'Activo' : 'Suspendido'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-g2">{formatDate(a.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <CreateAdminModal
          creatorRole={role}
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); load() }}
        />
      )}
    </>
  )
}
