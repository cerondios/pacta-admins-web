'use client'
import { useEffect, useState } from 'react'
import { complianceConfigApi } from '@/lib/api'
import { Button } from '@/components/atoms'
import { CreateComplianceConfigModal } from './CreateComplianceConfigModal'
import type { ComplianceDocConfig, AdminRole } from '@/lib/types'

interface Props {
  role: AdminRole
}

export function ComplianceConfigs({ role }: Props) {
  const [configs,     setConfigs]     = useState<ComplianceDocConfig[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')
  const [showModal,   setShowModal]   = useState(false)
  const [deletingId,  setDeletingId]  = useState<string | null>(null)
  const [countryFilter, setCountryFilter] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setConfigs(await complianceConfigApi.listAll())
    } catch {
      setError('No se pudo cargar las configuraciones')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await complianceConfigApi.delete(id)
      setConfigs((prev) => prev.filter((c) => c.id !== id))
    } catch {
      setError('No se pudo eliminar la configuración')
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = countryFilter.trim()
    ? configs.filter((c) => c.country_code.toLowerCase() === countryFilter.trim().toLowerCase())
    : configs

  const countries = Array.from(new Set(configs.map((c) => c.country_code))).sort()

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-serif text-[26px] text-navy">Configuración de compliance</h1>
          <p className="text-[13px] text-g1 mt-0.5">{configs.length} tipo(s) de documento configurados</p>
        </div>
        <Button variant="solid" size="sm" onClick={() => setShowModal(true)}>
          + Nueva configuración
        </Button>
      </div>

      {countries.length > 1 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setCountryFilter('')}
            className={`text-[11px] font-bold uppercase tracking-[.5px] px-3 py-1.5 rounded-full border transition-colors ${
              !countryFilter
                ? 'bg-navy text-white border-navy'
                : 'bg-white text-g1 border-g3 hover:border-navy hover:text-navy'
            }`}
          >
            Todos
          </button>
          {countries.map((c) => (
            <button
              key={c}
              onClick={() => setCountryFilter(c === countryFilter ? '' : c)}
              className={`text-[11px] font-bold uppercase tracking-[.5px] px-3 py-1.5 rounded-full border transition-colors ${
                countryFilter === c
                  ? 'bg-navy text-white border-navy'
                  : 'bg-white text-g1 border-g3 hover:border-navy hover:text-navy'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-16 text-g2 text-sm">Cargando…</div>
      )}

      {error && (
        <div className="bg-danger-l text-danger text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
      )}

      {!loading && !error && (
        <div className="bg-white rounded-2xl border border-g3 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-g3">
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">País</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Código de tipo</th>
                <th className="text-left text-[10px] font-bold uppercase tracking-[.6px] text-g2 px-5 py-3">Nombre</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-g2">
                    {countryFilter ? `Sin configuraciones para "${countryFilter.toUpperCase()}"` : 'Sin configuraciones aún'}
                  </td>
                </tr>
              )}
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-g3 last:border-0 hover:bg-g4 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="text-[11px] font-bold uppercase tracking-[.5px] bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
                      {c.country_code}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[12px] text-navy">{c.type_code}</td>
                  <td className="px-5 py-3.5 text-g1">{c.display_name}</td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={deletingId === c.id}
                      onClick={() => handleDelete(c.id)}
                    >
                      {deletingId === c.id ? 'Eliminando…' : 'Eliminar'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <CreateComplianceConfigModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); load() }}
        />
      )}
    </>
  )
}
