import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function AssistantDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="mb-6 text-3xl font-bold">
              Dashboard Asistente
            </h1>

            <Card>
              <CardHeader>
                <CardTitle>Bienvenido</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Use el menú lateral para acceder a las funciones de asistente:
                </p>
                <ul className="mt-4 list-disc space-y-2 pl-6">
                  <li>Gestionar pacientes</li>
                  <li>Importar datos históricos</li>
                  <li>Realizar correcciones</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

