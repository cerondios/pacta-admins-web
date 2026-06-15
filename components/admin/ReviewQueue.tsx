'use client'
import { useEffect, useState } from 'react'
import { reviewerApi, filesApi } from '@/lib/api'
import { Button } from '@/components/atoms'
import type { UserReviewRequest, PropertyReviewItem } from '@/lib/types'

// ── Shared ────────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING_REVIEW: 'bg-warning-l text-warning',
    APPROVED:       'bg-success-l text-success',
    REJECTED:       'bg-danger-l text-danger',
    PUBLISHED:      'bg-success-l text-success',
    DRAFT:          'bg-g3 text-g1',
    PAUSED:         'bg-g3 text-g1',
    ARCHIVED:       'bg-g3 text-g2',
    BLOCKED:        'bg-danger-l text-danger',
  }
  const labels: Record<string, string> = {
    PENDING_REVIEW: 'Pendiente',
    APPROVED:       'Aprobado',
    REJECTED:       'Rechazado',
    PUBLISHED:      'Publicada',
    DRAFT:          'Borrador',
    PAUSED:         'Pausada',
    ARCHIVED:       'Archivada',
    BLOCKED:        'Bloqueada',
  }
  return (
    <span className={`text-[10px] font-bold uppercase tracking-[.4px] px-2 py-0.5 rounded-full ${styles[status] ?? 'bg-g3 text-g1'}`}>
      {labels[status] ?? status.toLowerCase()}
    </span>
  )
}

// ── User review ───────────────────────────────────────────────────────────────

function DocPreview({ fileKey, label }: { fileKey: string; label: string }) {
  const [url,     setUrl]     = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [visible, setVisible] = useState(false)

  const load = async () => {
    if (url) { setVisible(true); return }
    setLoading(true)
    try {
      const { url: viewUrl } = await filesApi.getViewUrl(fileKey)
      setUrl(viewUrl)
      setVisible(true)
    } catch {
      // silently fail — reviewer can still approve/reject
    } finally {
      setLoading(false)
    }
  }

  const isPdf = fileKey.toLowerCase().endsWith('.pdf')

  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[10px] font-bold uppercase tracking-[.5px] text-g2">{label}</span>
        {!visible && (
          <button
            onClick={load}
            disabled={loading}
            className="text-[10px] font-semibold text-teal bg-transparent border-none cursor-pointer hover:opacity-75 disabled:opacity-40"
          >
            {loading ? 'Cargando…' : 'Ver'}
          </button>
        )}
        {visible && (
          <button
            onClick={() => setVisible(false)}
            className="text-[10px] font-semibold text-g1 bg-transparent border-none cursor-pointer hover:opacity-75"
          >
            Ocultar
          </button>
        )}
      </div>

      {visible && url && (
        isPdf ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-teal underline-offset-2 hover:underline"
          >
            📄 Abrir PDF
          </a>
        ) : (
          <img
            src={url}
            alt={label}
            className="w-full max-w-[260px] rounded-[8px] border border-g3 object-cover"
          />
        )
      )}
    </div>
  )
}

interface UserCardProps {
  item:     UserReviewRequest
  onAction: () => void
}

function UserCard({ item, onAction }: UserCardProps) {
  const [busy, setBusy] = useState<string | null>(null)

  const act = async (fn: () => Promise<unknown>, key: string) => {
    setBusy(key)
    try { await fn(); onAction() }
    catch { /* parent refetches */ }
    finally { setBusy(null) }
  }

  return (
    <div className="bg-white rounded-2xl border border-g3 p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-navy text-[15px]">{item.full_name}</p>
          <p className="text-[12px] text-g1 mt-0.5">{item.email}</p>
        </div>
        <span className="text-[11px] font-bold bg-warning-l text-warning px-2.5 py-1 rounded-full">
          {item.pending_count} pendiente{item.pending_count !== 1 ? 's' : ''}
        </span>
      </div>

      {item.kyc && (
        <div className="border border-g3 rounded-xl p-4 bg-g4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[.5px] text-g1">KYC · Identidad</span>
              <StatusBadge status={item.kyc.status} />
            </div>
            <span className="text-[11px] text-g2">{item.kyc.submitted_at?.slice(0, 10)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-3">
            <DocPreview fileKey={item.kyc.front_key}  label="Documento frente" />
            <DocPreview fileKey={item.kyc.rear_key}   label="Documento reverso" />
            <DocPreview fileKey={item.kyc.selfie_key} label="Selfie" />
          </div>

          {item.kyc.status === 'PENDING_REVIEW' && (
            <div className="flex gap-2 mt-1">
              <Button variant="success" size="sm" disabled={busy !== null}
                onClick={() => act(() => reviewerApi.approveKyc(item.user_id), 'kyc-approve')}>
                {busy === 'kyc-approve' ? '…' : 'Aprobar'}
              </Button>
              <Button variant="danger" size="sm" disabled={busy !== null}
                onClick={() => act(() => reviewerApi.rejectKyc(item.user_id), 'kyc-reject')}>
                {busy === 'kyc-reject' ? '…' : 'Rechazar'}
              </Button>
            </div>
          )}
        </div>
      )}

      {item.documents.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[.5px] text-g1">
            Documentos ({item.documents.length})
          </p>
          {item.documents.map((doc) => (
            <div key={doc.id} className="border border-g3 rounded-xl p-3.5 bg-g4">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-semibold text-navy">{doc.type.replace(/_/g, ' ')}</span>
                  <StatusBadge status={doc.status} />
                </div>
                <span className="text-[11px] text-g2">{doc.submitted_at?.slice(0, 10)}</span>
              </div>
              {doc.issued_at && (
                <p className="text-[11px] text-g2 mb-2">
                  Vigencia: {doc.issued_at?.slice(0, 10)} → {doc.expires_at?.slice(0, 10)}
                </p>
              )}

              <div className="mb-2">
                <DocPreview fileKey={doc.key} label="Documento" />
              </div>

              {doc.status === 'PENDING_REVIEW' && (
                <div className="flex gap-2">
                  <Button variant="success" size="sm" disabled={busy !== null}
                    onClick={() => act(() => reviewerApi.approveDocument(doc.id), `doc-approve-${doc.id}`)}>
                    {busy === `doc-approve-${doc.id}` ? '…' : 'Aprobar'}
                  </Button>
                  <Button variant="danger" size="sm" disabled={busy !== null}
                    onClick={() => act(() => reviewerApi.rejectDocument(doc.id), `doc-reject-${doc.id}`)}>
                    {busy === `doc-reject-${doc.id}` ? '…' : 'Rechazar'}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Property review ───────────────────────────────────────────────────────────

const TYPE_LABEL: Record<string, string> = {
  APARTMENT: 'Apartamento',
  HOUSE:     'Casa',
  PARKING:   'Parqueadero',
  ROOM:      'Habitación',
}

const STATUS_ORDER: Record<string, number> = {
  PENDING_REVIEW: 0,
  DRAFT:          1,
  PUBLISHED:      2,
  PAUSED:         3,
  REJECTED:       4,
  ARCHIVED:       5,
  BLOCKED:        6,
}

function sortByStatus(items: PropertyReviewItem[]): PropertyReviewItem[] {
  return [...items].sort((a, b) =>
    (STATUS_ORDER[a.status] ?? 99) - (STATUS_ORDER[b.status] ?? 99)
  )
}

interface PropertyCardProps {
  item:     PropertyReviewItem
  onAction: () => void
}

function PropertyCard({ item, onAction }: PropertyCardProps) {
  const [busy,    setBusy]    = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const act = async (fn: () => Promise<unknown>, key: string) => {
    setBusy(key)
    try { await fn(); onAction() }
    catch { /* parent refetches */ }
    finally { setBusy(null) }
  }

  const photos = item.photo_urls ?? []
  const displayPhotos = showAll ? photos : photos.slice(0, 3)

  return (
    <div className="bg-white rounded-2xl border border-g3 p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-navy text-[15px]">{item.title ?? 'Sin título'}</p>
          <p className="text-[12px] text-g1 mt-0.5">
            {[item.neighborhood, item.city].filter(Boolean).join(', ') || 'Sin ubicación'}
          </p>
          {item.address && (
            <p className="text-[11px] text-g2 mt-0.5">{item.address}</p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <StatusBadge status={item.status} />
          {item.type && (
            <span className="text-[10px] font-bold uppercase tracking-[.4px] px-2 py-0.5 rounded-full bg-g3 text-g1">
              {TYPE_LABEL[item.type] ?? item.type}
            </span>
          )}
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {item.area != null && (
          <Stat label="Área" value={`${item.area} ${item.area_unit ?? 'm²'}`} />
        )}
        {item.bedrooms != null && (
          <Stat label="Habitaciones" value={String(item.bedrooms)} />
        )}
        {item.bathrooms != null && (
          <Stat label="Baños" value={String(item.bathrooms)} />
        )}
        {item.floor != null && (
          <Stat label="Piso" value={String(item.floor)} />
        )}
        {item.monthly_rent != null && (
          <Stat
            label="Arriendo"
            value={`${item.currency ?? 'COP'} ${item.monthly_rent.toLocaleString()}`}
          />
        )}
      </div>

      {/* Missing fields warning */}
      {item.missing_publish_fields?.length > 0 && (
        <div className="bg-warning-l rounded-xl px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-[.4px] text-warning mb-1">
            Campos faltantes para publicar
          </p>
          <ul className="list-disc list-inside text-[11px] text-warning space-y-0.5">
            {item.missing_publish_fields.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Photos */}
      {photos.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.5px] text-g1 mb-2">
            Fotos ({photos.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {displayPhotos.map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`Foto ${i + 1}`}
                className="w-24 h-20 object-cover rounded-xl border border-g3"
              />
            ))}
          </div>
          {photos.length > 3 && (
            <button
              onClick={() => setShowAll((v) => !v)}
              className="mt-1.5 text-[11px] font-semibold text-teal bg-transparent border-none cursor-pointer hover:opacity-75"
            >
              {showAll ? 'Ver menos' : `Ver ${photos.length - 3} más`}
            </button>
          )}
        </div>
      )}

      {/* Landlord */}
      <p className="text-[11px] text-g2">
        Propietario: <span className="font-mono">{item.landlord_id}</span>
      </p>

      {/* Actions */}
      {item.status === 'PENDING_REVIEW' && (
        <div className="flex gap-2">
          <Button variant="success" size="sm" disabled={busy !== null}
            onClick={() => act(() => reviewerApi.approveProperty(item.id), 'approve')}>
            {busy === 'approve' ? '…' : 'Aprobar'}
          </Button>
          <Button variant="danger" size="sm" disabled={busy !== null}
            onClick={() => act(() => reviewerApi.rejectProperty(item.id), 'reject')}>
            {busy === 'reject' ? '…' : 'Rechazar'}
          </Button>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-g4 rounded-xl px-3 py-2">
      <p className="text-[10px] font-bold uppercase tracking-[.4px] text-g2 mb-0.5">{label}</p>
      <p className="text-[13px] font-semibold text-navy">{value}</p>
    </div>
  )
}

// ── Root component ────────────────────────────────────────────────────────────

type Tab = 'users' | 'properties'

export function ReviewQueue() {
  const [tab,       setTab]       = useState<Tab>('users')
  const [queue,     setQueue]     = useState<UserReviewRequest[]>([])
  const [properties, setProps]    = useState<PropertyReviewItem[]>([])
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      if (tab === 'users') {
        setQueue(await reviewerApi.getPending())
      } else {
        setProps(sortByStatus(await reviewerApi.getAllProperties()))
      }
    } catch {
      setError('No se pudo cargar la cola de revisión')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [tab])

  const tabClass = (t: Tab) =>
    `text-[13px] font-semibold pb-2 border-b-2 cursor-pointer transition-colors ${
      tab === t
        ? 'border-navy text-navy'
        : 'border-transparent text-g1 hover:text-navy'
    }`

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-serif text-[26px] text-navy">Cola de revisión</h1>
          {!loading && !error && (
            <p className="text-[13px] text-g1 mt-0.5">
              {tab === 'users'
                ? `${queue.length} usuario${queue.length !== 1 ? 's' : ''} con revisiones pendientes`
                : `${properties.length} propiedad${properties.length !== 1 ? 'es' : ''} en total`
              }
            </p>
          )}
        </div>
        <button onClick={load} disabled={loading}
          className="text-[12px] text-teal font-semibold bg-transparent border-none cursor-pointer hover:opacity-75 disabled:opacity-40">
          Actualizar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-g3 mb-5">
        <button className={tabClass('users')} onClick={() => setTab('users')}>
          Usuarios
        </button>
        <button className={tabClass('properties')} onClick={() => setTab('properties')}>
          Propiedades
        </button>
      </div>

      {error && (
        <div className="bg-danger-l text-danger text-sm rounded-xl px-4 py-3 mb-4">{error}</div>
      )}

      {loading && (
        <div className="text-[13px] text-g1">Cargando…</div>
      )}

      {!loading && !error && tab === 'users' && queue.length === 0 && (
        <div className="bg-white rounded-2xl border border-g3 flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[15px] font-semibold text-navy mb-1">Sin revisiones pendientes</p>
          <p className="text-[13px] text-g1">Todas las solicitudes han sido procesadas.</p>
        </div>
      )}

      {!loading && !error && tab === 'properties' && properties.length === 0 && (
        <div className="bg-white rounded-2xl border border-g3 flex flex-col items-center justify-center py-16 text-center">
          <p className="text-[15px] font-semibold text-navy mb-1">Sin propiedades</p>
          <p className="text-[13px] text-g1">No hay propiedades registradas aún.</p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {!loading && tab === 'users' && queue.map((item) => (
          <UserCard key={item.user_id} item={item} onAction={load} />
        ))}
        {!loading && tab === 'properties' && properties.map((item) => (
          <PropertyCard key={item.id} item={item} onAction={load} />
        ))}
      </div>
    </>
  )
}
