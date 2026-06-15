import { ClientOnly } from '@/components/ClientOnly'
import { Logo } from '@/components/atoms/Logo'
import { LoginForm } from '@/components/organisms/LoginForm'
import { Toast } from '@/components/atoms/Toast'

export default function LoginPage() {
  return (
    <ClientOnly>
      <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
        {/* Left panel */}
        <div
          className="hidden md:flex flex-col justify-between p-14 relative overflow-hidden"
          style={{ background: 'linear-gradient(160deg,#0a1628 0%,#0d1f3c 55%,#1a2a4a 100%)' }}
        >
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full"
            style={{ background: 'radial-gradient(circle,rgba(59,130,246,.12) 0%,transparent 70%)' }} />

          <Logo variant="light" size="lg" className="relative z-10" />

          <div className="relative z-10">
            <h2 className="font-serif text-[38px] text-white leading-[1.15] mb-3">
              Panel de<br />
              <em className="text-blue-300 not-italic">operadores.</em>
            </h2>
            <p className="text-sm text-white/55 leading-[1.7] mb-7">
              Acceso restringido al equipo interno de Pacta. Si no eres operador, vuelve al inicio.
            </p>
            <div className="flex flex-col gap-2.5">
              {[
                'Gestión de usuarios y propiedades',
                'Revisión de aplicaciones y scoring',
                'Administración de notificaciones',
                'Control de acceso por roles',
              ].map((f) => (
                <div key={f} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-300 flex-shrink-0" />
                  <span className="text-[13px] text-white/70">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <span className="text-[11px] text-white/30 relative z-10">© 2025 Pacta Technologies SAS</span>
        </div>

        {/* Right panel */}
        <div className="bg-white flex items-center justify-center px-6 py-14">
          <LoginForm />
        </div>
      </div>
      <Toast />
    </ClientOnly>
  )
}
