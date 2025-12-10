import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SessionForm } from '@/components/forms/session-form'
import { getCurrentProfessionalId } from '@/lib/supabase/auth'
import { getCurrentProfessionalTherapies } from '@/lib/data/professional/therapies'
import { getActivePatients } from '@/lib/data/common/patients'

export default async function NewSessionPage() {
  const professionalId = await getCurrentProfessionalId()

  if (!professionalId) {
    return <div>Professional record not found</div>
  }

  const therapies = await getCurrentProfessionalTherapies()
  const patients = await getActivePatients()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-6 text-3xl font-bold">Nueva Sesión</h1>

            <Card>
              <CardHeader>
                <CardTitle>Registrar Sesión</CardTitle>
              </CardHeader>
              <CardContent>
                <SessionForm
                  professionalId={professionalId}
                  therapies={therapies}
                  patients={patients}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

