import { useEffect, useState } from 'react'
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

const emptyForm = () => ({
  amount: '',
  category: 'Food',
  note: '',
  date: today(),
})

export default function ExpenseForm({ editing, onDone }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(emptyForm())

  useEffect(() => {
    if (editing) {
      setForm({
        amount: String(editing.amount),
        category: editing.category,
        note: editing.note || '',
        date: editing.date,
      })
    } else {
      setForm(emptyForm())
    }
  }, [editing])

  const save = useMutation({
    mutationFn: () => {
      const body = { ...form, amount: parseFloat(form.amount) }
      return editing
        ? api.put(`/expenses/${editing.id}`, body)
        : api.post('/expenses', body)
    },
    onSuccess: () => {
      queryClient.invalidateQueries()
      if (editing) {
        onDone()
      } else {
        setForm({ ...form, amount: '', note: '' })
      }
    },
  })

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const options = CATEGORIES.includes(form.category)
    ? CATEGORIES
    : [...CATEGORIES, form.category]

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate()
      }}
      className="bg-white rounded-2xl shadow p-5 grid gap-3 md:grid-cols-5"
    >
      {editing && (
        <p className="md:col-span-5 text-sm font-medium text-indigo-700">
          Editing an expense. Change the details and click Save changes.
        </p>
      )}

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
        {options.map((c) => (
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

      <div className="flex gap-2">
        <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium py-2">
          {save.isPending ? 'Saving...' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={onDone}
            className="border rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}