'use client'
import { useState } from 'react'
import { Button } from '@/components/atoms'
import { propertyConfigApi } from '@/lib/api'
import type { PropertyType, AttributeCategory } from '@/lib/types'

interface Props {
  onClose:   () => void
  onCreated: () => void
}

const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: 'APARTMENT', label: 'Apartamento' },
  { value: 'HOUSE',     label: 'Casa' },
  { value: 'PARKING',   label: 'Parqueadero' },
  { value: 'ROOM',      label: 'Habitación' },
]

const CATEGORIES: { value: AttributeCategory; label: string }[] = [
  { value: 'AMENITY', label: 'Amenidad' },
  { value: 'SERVICE', label: 'Servicio' },
  { value: 'FEATURE', label: 'Característica' },
]

export function CreatePropertyAttributeConfigModal({ onClose, onCreated }: Props) {
  const [propertyType, setPropertyType] = useState<PropertyType>('APARTMENT')
  const [category,     setCategory]     = useState<AttributeCategory>('AMENITY')
  const [displayName,  setDisplayName]  = useState('')
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)

  const handleSubmit = async () => {
    if (!displayName.trim()) { setError('El nombre es obligatorio'); return }
    setError('')
    setLoading(true)
    try {
      await propertyConfigApi.create({ property_type: propertyType, category, display_name: displayName.trim() })
      onCreated()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('403')) setError('No tienes permiso para crear configuraciones')
      else setError('Algo salió mal. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass  = 'w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]'
  const selectClass = inputClass + ' cursor-pointer'
  const labelClass  = 'block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-7 animate-db-modal-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-[22px] text-navy">Nuevo atributo</h2>
          <button
            onClick={onClose}
            className="text-g2 hover:text-navy transition-colors bg-transparent border-none cursor-pointer text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass}>Tipo de propiedad</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className={selectClass}
            >
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as AttributeCategory)}
              className={selectClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Nombre para mostrar</label>
            <input
              type="text"
              placeholder="Ej: Piscina, Gimnasio, Internet incluido"
              value={displayName}
              autoFocus
              onChange={(e) => { setDisplayName(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              className={inputClass}
            />
          </div>

          {error && <p className="text-[12px] text-warm">{error}</p>}
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" size="md" fullWidth onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button variant="solid" size="md" fullWidth onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creando…' : 'Crear atributo'}
          </Button>
        </div>
      </div>
    </div>
  )
}
