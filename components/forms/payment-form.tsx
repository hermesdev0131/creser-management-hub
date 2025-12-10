'use client'

import { useState } from 'react'
import { createPayment } from '@/app/actions/professional/payments'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getTodayISO } from '@/lib/utils'
import type { Patient, ProfessionalTherapyInfo } from '@/lib/types'

interface PaymentFormProps {
  professionalId: string
  therapies: ProfessionalTherapyInfo[]
  patients: Patient[]
}

export function PaymentForm({ professionalId, therapies, patients }: PaymentFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    setSuccess(false)

    formData.append('professional_id', professionalId)

    const result = await createPayment(formData)

    if (result.success) {
      setSuccess(true)
      // Reset form
      const form = document.getElementById('payment-form') as HTMLFormElement
      form?.reset()
    } else {
      setError(result.error)
    }

    setLoading(false)
  }

  const currentDate = getTodayISO()

  return (
    <form id="payment-form" action={handleSubmit} className="space-y-4">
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="month">Mes</Label>
          <select
            id="month"
            name="month"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-primary-500"
          >
            <option value="1">Enero</option>
            <option value="2">Febrero</option>
            <option value="3">Marzo</option>
            <option value="4">Abril</option>
            <option value="5">Mayo</option>
            <option value="6">Junio</option>
            <option value="7">Julio</option>
            <option value="8">Agosto</option>
            <option value="9">Septiembre</option>
            <option value="10">Octubre</option>
            <option value="11">Noviembre</option>
            <option value="12">Diciembre</option>
          </select>
        </div>

        <div>
          <Label htmlFor="year">Año</Label>
          <Input
            type="number"
            id="year"
            name="year"
            required
            min="2020"
            max="2100"
            defaultValue={new Date().getFullYear()}
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="amount">Monto (ARS)</Label>
        <Input
          type="number"
          id="amount"
          name="amount"
          required
          min="0"
          step="0.01"
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="payment_date">Fecha de Pago</Label>
        <Input
          type="date"
          id="payment_date"
          name="payment_date"
          required
          defaultValue={currentDate}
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
          Pago registrado exitosamente
        </div>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Registrando...' : 'Registrar Pago'}
      </Button>
    </form>
  )
}

