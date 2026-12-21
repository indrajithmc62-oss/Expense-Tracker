import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import ExpenseForm from '../components/ExpenseForm'
import { CategoryPie, TrendBar } from '../components/Charts'
import { downloadCsv } from '../exportCsv'

export default function Dashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const summary = useQuery({
    queryKey: ['summary'],
    queryFn: () => api.get('/expenses/summary').then((res) => res.data),
  })

  const expenses = useQuery({
    queryKey: ['expenses'],
    queryFn: () => api.get('/expenses').then((res) => res.data),
  })

  const deleteExpense = useMutation({
    mutationFn: (id) => api.delete(`/expenses/${id}`),
    onSuccess: () => queryClient.invalidateQueries(),
  })

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const rows = expenses.data || []

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-indigo-700">💸 ExpenseTracker</h1>
        <div className="space-x-4">
          <button
            onClick={() => downloadCsv(rows)}
            disabled={rows.length === 0}
            className="text-sm text-slate-600 hover:text-indigo-600 disabled:opacity-40"
          >
            Export CSV
          </button>
          <button onClick={logout} className="text-sm text-slate-600 hover:text-red-600">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-2xl p-6 shadow">
          <p className="text-sm opacity-80">Spent this month</p>
          <p className="text-4xl font-bold">
            ₹{Number(summary.data?.month_total ?? 0).toFixed(2)}
          </p>
        </div>

        <ExpenseForm />

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="font-semibold mb-2">By category (this month)</h2>
            <CategoryPie data={summary.data?.by_category || []} />
          </div>
          <div className="bg-white rounded-2xl shadow p-5">
            <h2 className="font-semibold mb-2">Last 6 months</h2>
            <TrendBar data={summary.data?.trend || []} />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 text-left">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Category</th>
                <th className="p-3">Note</th>
                <th className="p-3 text-right">Amount</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id} className="border-t hover:bg-slate-50">
                  <td className="p-3">{e.date}</td>
                  <td className="p-3">{e.category}</td>
                  <td className="p-3">{e.note}</td>
                  <td className="p-3 text-right font-medium">₹{e.amount.toFixed(2)}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => deleteExpense.mutate(e.id)}
                      className="text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="p-6 text-center text-slate-500">
              No expenses yet. Add your first one above.
            </p>
          )}
        </div>
      </main>
    </div>
  )
}