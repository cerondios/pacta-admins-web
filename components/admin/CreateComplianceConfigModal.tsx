'use client'
import { useState } from 'react'
import { Button } from '@/components/atoms'
import { complianceConfigApi } from '@/lib/api'

interface Props {
  onClose:   () => void
  onCreated: () => void
}

export function CreateComplianceConfigModal({ onClose, onCreated }: Props) {
  const [countryCode,  setCountryCode]  = useState('')
  const [typeCode,     setTypeCode]     = useState('')
  const [displayName,  setDisplayName]  = useState('')
  const [error,        setError]        = useState('')
  const [loading,      setLoading]      = useState(false)

  const handleSubmit = async () => {
    if (!countryCode.trim() || !typeCode.trim() || !displayName.trim()) {
      setError('Completa todos los campos')
      return
    }
    setError('')
    setLoading(true)
    try {
      await complianceConfigApi.create({
        country_code: countryCode.trim().toUpperCase(),
        type_code:    typeCode.trim().toUpperCase(),
        display_name: displayName.trim(),
      })
      onCreated()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.includes('409')) setError('Ya existe una configuración con ese país y tipo')
      else if (msg.includes('403')) setError('No tienes permiso para crear configuraciones')
      else setError('Algo salió mal. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'w-full px-3.5 py-3 rounded-[10px] border-[1.5px] border-g3 text-sm text-navy bg-g4 outline-none transition-all focus:border-teal focus:bg-white focus:shadow-[0_0_0_3px_rgba(26,122,110,.1)]'
  const labelClass = 'block text-[10px] font-bold uppercase tracking-[.6px] text-navy mb-1.5'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-7 animate-db-modal-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-[22px] text-navy">Nueva configuración</h2>
          <button
            onClick={onClose}
            className="text-g2 hover:text-navy transition-colors bg-transparent border-none cursor-pointer text-xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass}>Código de país</label>
            <input
              type="text"
              placeholder="CO"
              maxLength={2}
              value={countryCode}
              autoFocus
              onChange={(e) => { setCountryCode(e.target.value); setError('') }}
              className={inputClass}
            />
            <p className="text-[11px] text-g2 mt-1">ISO 3166-1 alpha-2 (ej: CO, MX, AR)</p>
          </div>

          <div>
            <label className={labelClass}>Código de tipo</label>
            <input
              type="text"
              placeholder="CEDULA"
              value={typeCode}
              onChange={(e) => { setTypeCode(e.target.value); setError('') }}
              className={inputClass}
            />
            <p className="text-[11px] text-g2 mt-1">Identificador interno del tipo de documento</p>
          </div>

          <div>
            <label className={labelClass}>Nombre para mostrar</label>
            <input
              type="text"
              placeholder="Cédula de Ciudadanía"
              value={displayName}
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
            {loading ? 'Creando…' : 'Crear configuración'}
          </Button>
        </div>
      </div>
    </div>
  )
}
