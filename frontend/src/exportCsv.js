const escapeCell = (value) => {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function downloadCsv(rows) {
  const header = ['Date', 'Category', 'Amount', 'Note']
  const lines = [header, ...rows.map((e) => [e.date, e.category, e.amount, e.note])]
  const csv = lines.map((line) => line.map(escapeCell).join(',')).join('\r\n')

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'expenses.csv'
  link.click()
  URL.revokeObjectURL(url)
}