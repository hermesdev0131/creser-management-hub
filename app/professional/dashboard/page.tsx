import { Header } from '@/components/layout/header'
import { Sidebar } from '@/components/layout/sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  getCurrentProfessionalBalance,
  getCurrentProfessionalDebtSummary,
} from '@/lib/data/professional/balance'
import { formatCurrency, formatMonthYear } from '@/lib/utils'

export default async function ProfessionalDashboardPage() {
  const summary = await getCurrentProfessionalDebtSummary()
  const balances = await getCurrentProfessionalBalance()

  // Get only balances with debt
  const balancesWithDebt = balances.filter((b) => b.total_balance > 0)
  const overdueBalances = balances.filter(
    (b) => b.total_balance > 0 && b.days_overdue > 0
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="mb-6 text-3xl font-bold">Mi Dashboard</h1>

            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Deuda Total
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-red-600">
                    {formatCurrency(summary.totalDebt)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Deuda Vencida
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-orange-600">
                    {formatCurrency(summary.overdueDebt)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Intereses Acumulados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-amber-600">
                    {formatCurrency(summary.totalInterest)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-gray-600">
                    Meses con Deuda
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{summary.monthsWithDebt}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Detalle de Deudas</CardTitle>
              </CardHeader>
              <CardContent>
                {balancesWithDebt.length === 0 ? (
                  <p className="text-center text-gray-600">
                    No tienes deudas pendientes
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="px-4 py-2 text-left">Paciente</th>
                          <th className="px-4 py-2 text-left">Terapia</th>
                          <th className="px-4 py-2 text-left">Mes</th>
                          <th className="px-4 py-2 text-right">Sesiones</th>
                          <th className="px-4 py-2 text-right">Adeudado</th>
                          <th className="px-4 py-2 text-right">Pagado</th>
                          <th className="px-4 py-2 text-right">Saldo</th>
                          <th className="px-4 py-2 text-right">Interés</th>
                          <th className="px-4 py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {balancesWithDebt.map((balance, idx) => (
                          <tr
                            key={idx}
                            className={`border-b ${
                              balance.days_overdue > 0 ? 'bg-red-50' : ''
                            }`}
                          >
                            <td className="px-4 py-2">{balance.patient_name}</td>
                            <td className="px-4 py-2">{balance.therapy_name}</td>
                            <td className="px-4 py-2">
                              {formatMonthYear(balance.month, balance.year)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {balance.sessions_count}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatCurrency(balance.amount_due)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatCurrency(balance.payments_made)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatCurrency(balance.principal_balance)}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatCurrency(balance.interest_amount)}
                            </td>
                            <td className="px-4 py-2 text-right font-bold">
                              {formatCurrency(balance.total_balance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}

