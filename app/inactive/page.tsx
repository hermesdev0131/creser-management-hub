import { logout } from '@/app/actions/auth/login'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function InactivePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-amber-600">
            Cuenta Inactiva
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-gray-600">
            Tu cuenta ha sido desactivada. Por favor contacta al administrador.
          </p>
          <form action={logout}>
            <Button type="submit" variant="outline" className="w-full">
              Cerrar Sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

