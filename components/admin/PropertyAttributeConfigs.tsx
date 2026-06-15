'use client'
import { useEffect, useState } from 'react'
import { propertyConfigApi } from '@/lib/api'
import { Button } from '@/components/atoms'
import { CreatePropertyAttributeConfigModal } from './CreatePropertyAttributeConfigModal'
import type { PropertyAttributeConfig } from '@/lib/types'

const PROPERTY_TYPES = ['APARTMENT', 'HOUSE', 'PARKING', 'ROOM'] as const
type PropertyType = typeof PROPERTY_TYPES[number]

const TYPE_LABEL: Record<PropertyType, string> = {
  APARTMENT: 'Apartamento',
  HOUSE:     'Casa',
  PARKING:   'Parqueadero',
  ROOM:      'Habitación',
}

const CATEGORY_LABEL: Record<string, string> = {
  FEATURE: 'Características',
  AMENITY: 'Amenidades',
  SERVICE: 'Servicios',
}

const CATEGORY_STYLE: Record<string, string> = {
  FEATURE: 'bg-warning-l text-warning',
  AMENITY: 'bg-blue-100 text-blue-700',
  SERVICE: 'bg-teal-xl text-teal',
}

const CATEGORIES = ['FEATURE', 'AMENITY', 'SERVICE'] as const

export function PropertyAttributeConfigs() {
  const [configs,    setConfigs]    = useState<PropertyAttributeConfig[]>([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState('')
  const [showModal,  setShowModal]  = useState(false)
  const [activeType, setActiveType] = useState<PropertyType>('APARTMENT')
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setConfigs(await propertyConfigApi.listAll())
    } catch {
      setError('No se pudo cargar los atributos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleToggle = async (c: PropertyAttributeConfig) => {
    setTogglingId(c.id)
    try {
      const updated = await propertyConfigApi.patch(c.id, { enabled: !c.enabled })
      setConfigs((prev) => prev.map((x) => x.id === c.id ? { ...x, enabled: updated.enabled } : x))
    } catch {
      setError('No se pudo actualizar el atributo')
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await propertyConfigApi.delete(id)
      setConfigs((prev) => prev.filter((c) => c.id !== id))
    } catch {
      setError('No se pudo eliminar el atributo')
    } finally {
      setDeletingId(null)
    }
  }

  const visible = configs.filter((c) => c.property_type === activeType)

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-[26px] text-navy">Atributos de propiedades</h1>
          <p className="text-[13px] text-g1 mt-0.5">{configs.length} atributo(s) configurados</p>
        </div>
        <Button variant="solid" size="sm" onClick={() => setShowModal(true)}>
          + Nuevo atributo
        </Button>
      </div>

      {/* Type tabs */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {PROPERTY_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setActiveType(t)}
            className={`text-[11px] font-bold uppercase tracking-[.5px] px-3 py-1.5 rounded-full border transition-colors ${
              activeType === t ? 'bg-navy text-white border-navy' : 'bg-white text-g1 border-g3 hover:border-navy hover:text-navy'
            }`}
          >
            {TYPE_LABEL[t]}
          </button>
        ))}
      </div>

      {loading && <div className="text-center py-16 text-g2 text-sm">Cargando…</div>}
      {error   && <div className="bg-danger-l text-danger text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

      {!loading && !error && (
        <div className="grid grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => {
            const items = visible.filter((c) => c.category === cat)
            return (
              <div key={cat} className="flex flex-col">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${CATEGORY_STYLE[cat]}`}>
                    {CATEGORY_LABEL[cat]}
                  </span>
                  <span className="text-[11px] text-g2">{items.length}</span>
                </div>
                <div className="bg-white rounded-2xl border border-g3 p-3 flex-1">
                  {items.length === 0 ? (
                    <p className="text-[13px] text-g2 text-center py-8">Sin atributos</p>
                  ) : (
                    <ul className="flex flex-col gap-1">
                      {items.map((c) => (
                        <li key={c.id} className="group flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-g4 transition-colors">
                          <span className={`text-[13px] font-medium leading-snug flex-1 ${c.enabled ? 'text-navy' : 'text-g2 line-through'}`}>
                            {c.display_name}
                          </span>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <button
                              disabled={togglingId === c.id}
                              onClick={() => handleToggle(c)}
                              title={c.enabled ? 'Deshabilitar' : 'Habilitar'}
                              className={`relative inline-flex h-4 w-7 cursor-pointer items-center rounded-full transition-colors border-none disabled:opacity-50 ${
                                c.enabled ? 'bg-teal' : 'bg-g3'
                              }`}
                            >
                              <span className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform ${
                                c.enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                              }`} />
                            </button>
                            <button
                              disabled={deletingId === c.id}
                              onClick={() => handleDelete(c.id)}
                              title="Eliminar"
                              className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-danger-l text-g2 hover:text-danger text-[11px] font-bold transition-colors disabled:opacity-40"
                            >
                              {deletingId === c.id ? '…' : '✕'}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <CreatePropertyAttributeConfigModal
          onClose={() => setShowModal(false)}
          onCreated={() => { setShowModal(false); load() }}
        />
      )}
    </>
  )
}
