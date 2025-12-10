import { NavLink } from './nav-link'
import { getUserRole } from '@/lib/supabase/auth'

export async function Sidebar() {
  const role = await getUserRole()

  if (!role) return null

  return (
    <aside className="w-64 border-r border-gray-200 bg-white">
      <nav className="flex flex-col gap-2 p-4">
        {role === 'admin' && (
          <>
            <NavLink href="/admin/dashboard">Dashboard</NavLink>
            <NavLink href="/admin/therapies">Terapias</NavLink>
            <NavLink href="/admin/professionals">Profesionales</NavLink>
            <NavLink href="/admin/settings">Configuración</NavLink>
          </>
        )}

        {role === 'assistant' && (
          <>
            <NavLink href="/assistant/dashboard">Dashboard</NavLink>
            <NavLink href="/assistant/patients">Pacientes</NavLink>
            <NavLink href="/assistant/import">Importar Datos</NavLink>
            <NavLink href="/assistant/corrections">Correcciones</NavLink>
          </>
        )}

        {role === 'professional' && (
          <>
            <NavLink href="/professional/dashboard">Dashboard</NavLink>
            <NavLink href="/professional/sessions">Sesiones</NavLink>
            <NavLink href="/professional/payments">Pagos</NavLink>
          </>
        )}
      </nav>
    </aside>
  )
}

