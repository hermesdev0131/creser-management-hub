import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-center text-red-600">
            Acceso No Autorizado
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-gray-600">
            No tienes permisos para acceder a esta página.
          </p>
          <Link href="/dashboard">
            <Button>Volver al Dashboard</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}

