'use client'

import { useState } from 'react'
import { createSession } from '@/app/actions/professional/sessions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Patient, ProfessionalTherapyInfo } from '@/lib/types'

interface SessionFormProps {
  professionalId: string
  therapies: ProfessionalTherapyInfo[]
  patients: Patient[]
}

export function SessionForm({ professionalId, therapies, patients }: SessionFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)

    formData.append('professional_id', professionalId)

    const result = await createSession(formData)

    if (result.success) {
      setSuccess(true)
      // Reset form
      const form = document.getElementById('session-form') as HTMLFormElement
      form?.reset()
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  return (
    <form id="session-form" action={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="therapy_id">Terapia</Label>
        <select
          id="therapy_id"
          name="therapy_id"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-primary-500"
        >
          <option value="">Seleccionar terapia...</option>
          {therapies.map((therapy) => (
            <option key={therapy.therapy_id} value={therapy.therapy_id}>
              {therapy.therapy_name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="patient_id">Paciente</Label>
        <select
          id="patient_id"
          name="patient_id"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-primary-500"
        >
          <option value="">Seleccionar paciente...</option>
          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.full_name} ({patient.type.toUpperCase()})
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="session_date">Fecha de Sesión</Label>
        <Input
          type="date"
          id="session_date"
          name="session_date"
          required
          className="mt-1"
        />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-md bg-green-50 p-4 text-sm text-green-800">
          Sesión creada exitosamente
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creando...' : 'Crear Sesión'}
      </Button>
    </form>
  )
}

