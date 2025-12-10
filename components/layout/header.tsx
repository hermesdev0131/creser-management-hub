import { getUserProfile } from '@/lib/supabase/auth'
import { logout } from '@/app/actions/auth/login'
import { Button } from '@/components/ui/button'

export async function Header() {
  const profile = await getUserProfile()

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-primary-600">CRECER</h1>
        </div>

        {profile && (
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <p className="font-medium">{profile.full_name}</p>
              <p className="text-gray-500 capitalize">{profile.role}</p>
            </div>
            <form action={logout}>
              <Button type="submit" variant="outline" size="sm">
                Salir
              </Button>
            </form>
          </div>
        )}
      </div>
    </header>
  )
}

