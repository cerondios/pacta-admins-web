'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getOperatorCookie, clearOperatorCookie } from '@/lib/cookies'
import { Logo } from '@/components/atoms/Logo'
import { AdminsTable } from '@/components/admin/AdminsTable'
import { ReviewQueue } from '@/components/admin/ReviewQueue'
import { ComplianceConfigs } from '@/components/admin/ComplianceConfigs'
import { PropertyAttributeConfigs } from '@/components/admin/PropertyAttributeConfigs'
import type { AdminRole } from '@/lib/types'

type AdminTab = 'operadores' | 'compliance' | 'propiedades'

interface OperatorClaims {
  id:    string
  role:  AdminRole
  email: string
}

function decodeToken(token: string): OperatorClaims | null {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64.padEnd(b64.length + (4 - b64.length % 4) % 4, '=')
    const json = JSON.parse(atob(padded))
    return { id: json.id, role: json.role, email: json.sub }
  } catch {
    return null
  }
}

const ROLE_LABEL: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN:       'Admin',
  REVIEWER:    'Revisor',
}

const ROLE_STYLE: Record<AdminRole, string> = {
  SUPER_ADMIN: 'bg-navy text-white',
  ADMIN:       'bg-blue-100 text-blue-700',
  REVIEWER:    'bg-teal-xl text-teal',
}

export default function DashboardPage() {
  const router = useRouter()
  const [operator,   setOperator]   = useState<OperatorClaims | null>(null)
  const [activeTab,  setActiveTab]  = useState<AdminTab>('operadores')

  useEffect(() => {
    const token = getOperatorCookie()
    if (!token) { router.replace('/login'); return }
    const claims = decodeToken(token)
    if (!claims) { router.replace('/login'); return }
    setOperator(claims)
  }, [router])

  const handleLogout = () => {
    clearOperatorCookie()
    router.replace('/login')
  }

  if (!operator) return null

  return (
    <div className="min-h-screen bg-g4">
      <header className="bg-white border-b border-g3 px-6 h-14 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <span className="text-[11px] font-bold uppercase tracking-[.8px] text-g2 hidden sm:block">
            Panel Operadores
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-[10px] font-bold uppercase tracking-[.5px] px-2.5 py-1 rounded-full ${ROLE_STYLE[operator.role]}`}>
            {ROLE_LABEL[operator.role]}
          </span>
          <span className="text-[12px] text-g1 hidden md:block">{operator.email}</span>
          <button
            onClick={handleLogout}
            className="text-[12px] text-warm font-semibold bg-transparent border-none cursor-pointer hover:opacity-75 transition-opacity"
          >
            Salir
          </button>
        </div>
      </header>

      <main className="px-4 py-6 max-w-5xl mx-auto">
        {operator.role === 'REVIEWER' ? (
          <ReviewQueue />
        ) : (
          <>
            <div className="flex gap-1 mb-6 bg-white border border-g3 rounded-xl p-1 w-fit">
              {([
                ['operadores',  'Operadores'],
                ['compliance',  'Compliance'],
                ['propiedades', 'Propiedades'],
              ] as [AdminTab, string][]).map(([tab, label]) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-[12px] font-semibold px-4 py-2 rounded-[9px] transition-all cursor-pointer border-none ${
                    activeTab === tab
                      ? 'bg-navy text-white shadow-sm'
                      : 'bg-transparent text-g1 hover:text-navy'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {activeTab === 'operadores'  && <AdminsTable role={operator.role} operatorId={operator.id} />}
            {activeTab === 'compliance'  && <ComplianceConfigs role={operator.role} />}
            {activeTab === 'propiedades' && <PropertyAttributeConfigs />}
          </>
        )}
      </main>
    </div>
  )
}
