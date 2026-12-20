import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'

const CATEGORIES = [
  'Food',
  'Travel',
  'Rent',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
]

const today = () => new Date().toLocaleDateString('en-CA')

export default function ExpenseForm() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    amount: '',
    category: 'Food',
    note: '',
    date: today(),
  })

  const addExpense = useMutation({
    mutationFn: () =>
      api.post('/expenses', { ...form, amount: parseFloat(form.amount) }),
    onSuccess: () => {
      queryClient.invalidateQueries()
      setForm({ ...form, amount: '', note: '' })
    },
  })

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        addExpense.mutate()
      }}
      className="bg-white rounded-2xl shadow p-5 grid gap-3 md:grid-cols-5"
    >
      <input
        required
        type="number"
        step="0.01"
        min="0.01"
        placeholder="Amount"
        className="border rounded-lg px-3 py-2"
        value={form.amount}
        onChange={update('amount')}
      />
      <select
        className="border rounded-lg px-3 py-2"
        value={form.category}
        onChange={update('category')}
      >
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input
        required
        type="date"
        className="border rounded-lg px-3 py-2"
        value={form.date}
        onChange={update('date')}
      />
      <input
        placeholder="Note (optional)"
        className="border rounded-lg px-3 py-2"
        value={form.note}
        onChange={update('note')}
      />
      <button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium py-2">
        {addExpense.isPending ? 'Adding...' : 'Add expense'}
      </button>
    </form>
  )
}