import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const CATEGORY_COLORS = ['#6366f1', '#f59e0b', '#14b8a6', '#f43f5e', '#8b5cf6']
const STORAGE_KEYS = {
  role: 'finance_dashboard_role',
  transactions: 'finance_dashboard_transactions',
  darkMode: 'finance_dashboard_dark_mode',
}

const INITIAL_TRANSACTIONS = [
  { id: 1, date: '2026-01-04', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 2, date: '2026-01-07', description: 'Groceries', category: 'Food', type: 'expense', amount: 128 },
  { id: 3, date: '2026-01-12', description: 'Netflix', category: 'Entertainment', type: 'expense', amount: 17 },
  { id: 4, date: '2026-02-02', description: 'Freelance', category: 'Side Income', type: 'income', amount: 900 },
  { id: 5, date: '2026-02-10', description: 'Fuel', category: 'Transport', type: 'expense', amount: 64 },
  { id: 6, date: '2026-02-16', description: 'Electricity Bill', category: 'Utilities', type: 'expense', amount: 95 },
  { id: 7, date: '2026-03-03', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 8, date: '2026-03-09', description: 'Restaurant', category: 'Food', type: 'expense', amount: 86 },
  { id: 9, date: '2026-03-14', description: 'Gym Membership', category: 'Health', type: 'expense', amount: 49 },
  { id: 10, date: '2026-04-01', description: 'Bonus', category: 'Salary', type: 'income', amount: 1200 },
  { id: 11, date: '2026-04-12', description: 'Movie Night', category: 'Entertainment', type: 'expense', amount: 28 },
  { id: 12, date: '2026-04-15', description: 'Bus Pass', category: 'Transport', type: 'expense', amount: 40 },
  { id: 13, date: '2026-05-03', description: 'Salary', category: 'Salary', type: 'income', amount: 4200 },
  { id: 14, date: '2026-05-08', description: 'Groceries', category: 'Food', type: 'expense', amount: 142 },
  { id: 15, date: '2026-05-20', description: 'Internet', category: 'Utilities', type: 'expense', amount: 58 },
  { id: 16, date: '2026-06-02', description: 'Freelance', category: 'Side Income', type: 'income', amount: 1100 },
  { id: 17, date: '2026-06-07', description: 'Doctor Visit', category: 'Health', type: 'expense', amount: 80 },
  { id: 18, date: '2026-06-17', description: 'Concert Ticket', category: 'Entertainment', type: 'expense', amount: 95 },
]

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function monthKeyFromDate(dateString) {
  const date = new Date(dateString)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function monthLabelFromKey(key) {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short' })
}

function App() {
  const [role, setRole] = useState(() => localStorage.getItem(STORAGE_KEYS.role) || 'viewer')
  const [transactions, setTransactions] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.transactions)
    if (!stored) return INITIAL_TRANSACTIONS
    try {
      const parsed = JSON.parse(stored)
      return Array.isArray(parsed) ? parsed : INITIAL_TRANSACTIONS
    } catch {
      return INITIAL_TRANSACTIONS
    }
  })
  const [isDark, setIsDark] = useState(() => localStorage.getItem(STORAGE_KEYS.darkMode) === 'true')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('dateDesc')
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState('')
  const [newTx, setNewTx] = useState({
    date: '2026-06-20',
    description: '',
    category: 'Food',
    type: 'expense',
    amount: '',
  })

  const stats = useMemo(() => {
    const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0)
    const expenses = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0)
    return { income, expenses, balance: income - expenses }
  }, [transactions])

  const monthlyTrend = useMemo(() => {
    const monthKeys = [...new Set(transactions.map((tx) => monthKeyFromDate(tx.date)))].sort()
    const monthMap = monthKeys.map((key) => ({
      key,
      month: monthLabelFromKey(key),
      income: 0,
      expense: 0,
      balance: 0,
    }))
    const monthIndexByKey = Object.fromEntries(monthMap.map((item, index) => [item.key, index]))
    transactions.forEach((tx) => {
      const monthKey = monthKeyFromDate(tx.date)
      const monthIndex = monthIndexByKey[monthKey]
      if (monthIndex === undefined) return
      if (tx.type === 'income') monthMap[monthIndex].income += tx.amount
      if (tx.type === 'expense') monthMap[monthIndex].expense += tx.amount
    })
    monthMap.forEach((item) => {
      item.balance = item.income - item.expense
    })
    return monthMap.map(({ key, ...rest }) => rest)
  }, [transactions])

  const categoryBreakdown = useMemo(() => {
    const totals = {}
    transactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        totals[tx.category] = (totals[tx.category] || 0) + tx.amount
      })

    return Object.entries(totals).map(([name, value]) => ({ name, value }))
  }, [transactions])

  const visibleTransactions = useMemo(() => {
    let list = [...transactions]
    if (typeFilter !== 'all') {
      list = list.filter((tx) => tx.type === typeFilter)
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        (tx) =>
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q) ||
          tx.date.includes(q),
      )
    }

    list.sort((a, b) => {
      if (sortBy === 'dateDesc') return new Date(b.date) - new Date(a.date)
      if (sortBy === 'dateAsc') return new Date(a.date) - new Date(b.date)
      if (sortBy === 'amountDesc') return b.amount - a.amount
      if (sortBy === 'amountAsc') return a.amount - b.amount
      return 0
    })

    return list
  }, [transactions, typeFilter, search, sortBy])

  const insights = useMemo(() => {
    if (!transactions.length) {
      return [
        'No data available yet. Add transactions to generate insights.',
        'Monthly comparison appears once enough data is available.',
      ]
    }

    const highestCategory =
      categoryBreakdown.length > 0
        ? [...categoryBreakdown].sort((a, b) => b.value - a.value)[0]
        : { name: 'N/A', value: 0 }

    const lastTwo = monthlyTrend.slice(-2)
    const previousMonth = lastTwo[0] || { expense: 0 }
    const currentMonth = lastTwo[1] || { expense: 0 }
    const change = currentMonth.expense - previousMonth.expense
    const direction = change > 0 ? 'increased' : change < 0 ? 'decreased' : 'stayed the same'

    return [
      `Highest spending category: ${highestCategory.name} (${currency.format(highestCategory.value)}).`,
      `Compared to last month, spending ${direction} by ${currency.format(Math.abs(change))}.`,
      `Savings health: current net balance is ${currency.format(stats.balance)}.`,
    ]
  }, [transactions, categoryBreakdown, monthlyTrend, stats.balance])

  const canEdit = role === 'admin'
  const pageClass = isDark ? 'min-h-screen bg-slate-950 text-slate-100' : 'min-h-screen bg-slate-100 text-slate-900'
  const sectionCardClass = isDark ? 'rounded-2xl bg-slate-900 p-5 shadow-sm' : 'rounded-2xl bg-white p-5 shadow-sm'
  const controlClass = isDark
    ? 'rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500'
    : 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-400'
  const disabledControlClass = isDark ? 'disabled:bg-slate-800 disabled:text-slate-400' : 'disabled:bg-slate-100'
  const subtleTextClass = isDark ? 'text-slate-400' : 'text-slate-500'
  const rowBorderClass = isDark ? 'border-slate-800' : 'border-slate-100'
  const headerBorderClass = isDark ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'
  const tagTone = isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-50 text-slate-600'

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.role, role)
  }, [role])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions))
  }, [transactions])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.darkMode, String(isDark))
  }, [isDark])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(timer)
  }, [toast])

  const resetForm = () => {
    setNewTx({
      date: '2026-06-20',
      description: '',
      category: 'Food',
      type: 'expense',
      amount: '',
    })
    setEditingId(null)
    setFormError('')
  }

  const exportTransactions = (format) => {
    const source = visibleTransactions
    const today = new Date().toISOString().slice(0, 10)
    const filename = `transactions-${today}.${format}`
    let content = ''
    let mime = ''

    if (format === 'json') {
      content = JSON.stringify(source, null, 2)
      mime = 'application/json'
    } else {
      const rows = source.map((tx) => [tx.date, tx.description, tx.category, tx.type, tx.amount])
      const header = ['date', 'description', 'category', 'type', 'amount']
      const csvLines = [header, ...rows].map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      content = csvLines.join('\n')
      mime = 'text/csv;charset=utf-8'
    }

    const blob = new Blob([content], { type: mime })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setToast(`Exported ${source.length} transaction(s) as ${format.toUpperCase()}.`)
  }

  const handleSubmitTransaction = (event) => {
    event.preventDefault()
    if (!canEdit) return

    const trimmedDescription = newTx.description.trim()
    const trimmedCategory = newTx.category.trim()
    const amountNum = Number(newTx.amount)
    if (!trimmedDescription || !newTx.date || !trimmedCategory || !amountNum) {
      setFormError('All fields are required. Please complete every field.')
      return
    }
    if (amountNum <= 0) {
      setFormError('Amount must be greater than 0.')
      return
    }
    setFormError('')

    if (editingId) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === editingId
            ? {
                ...tx,
                date: newTx.date,
                description: trimmedDescription,
                category: trimmedCategory,
                type: newTx.type,
                amount: amountNum,
              }
            : tx,
        ),
      )
      setToast('Transaction updated successfully.')
      resetForm()
      return
    }

    setTransactions((prev) => [
      {
        id: Date.now(),
        date: newTx.date,
        description: trimmedDescription,
        category: trimmedCategory,
        type: newTx.type,
        amount: amountNum,
      },
      ...prev,
    ])
    setNewTx((prev) => ({ ...prev, description: '', amount: '' }))
    setToast('Transaction added successfully.')
  }

  const handleEdit = (tx) => {
    if (!canEdit) return
    setEditingId(tx.id)
    setFormError('')
    setNewTx({
      date: tx.date,
      description: tx.description,
      category: tx.category,
      type: tx.type,
      amount: String(tx.amount),
    })
  }

  const handleDelete = (id) => {
    if (!canEdit) return
    setTransactions((prev) => prev.filter((tx) => tx.id !== id))
    if (editingId === id) {
      resetForm()
    }
    setToast('Transaction deleted.')
  }

  return (
    <div className={pageClass}>
      <div className="mx-auto max-w-7xl p-4 md:p-8">
        <header className={`${sectionCardClass} mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center`}>
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">Finance Dashboard</h1>
            <p className={`mt-1 text-sm ${subtleTextClass}`}>Track balance, spending patterns, and transaction activity.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={
                isDark
                  ? 'inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 p-1'
                  : 'inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-slate-100 p-1'
              }
              role="group"
              aria-label="Theme toggle"
            >
              <button
                type="button"
                onClick={() => setIsDark(false)}
                className={
                  isDark
                    ? 'rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:bg-slate-700'
                    : 'rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm transition-colors'
                }
                aria-pressed={!isDark}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setIsDark(true)}
                className={
                  isDark
                    ? 'rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors'
                    : 'rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200'
                }
                aria-pressed={isDark}
              >
                Dark
              </button>
            </div>
            <label className={isDark ? 'text-sm font-medium text-slate-300' : 'text-sm font-medium text-slate-700'} htmlFor="role">
              Role
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={controlClass}
            >
              <option value="viewer">Viewer (read-only)</option>
              <option value="admin">Admin (add, edit, delete)</option>
            </select>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <SummaryCard label="Total Balance" value={currency.format(stats.balance)} tone="indigo" isDark={isDark} />
          <SummaryCard label="Total Income" value={currency.format(stats.income)} tone="emerald" isDark={isDark} />
          <SummaryCard label="Total Expenses" value={currency.format(stats.expenses)} tone="rose" isDark={isDark} />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <ChartCard title="Balance Trend (Monthly)" isDark={isDark}>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="balance" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Expense Breakdown by Category" isDark={isDark}>
            {categoryBreakdown.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryBreakdown} dataKey="value" nameKey="name" outerRadius={92} label>
                      {categoryBreakdown.map((entry, index) => (
                        <Cell key={`${entry.name}-${entry.value}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState title="No expense data yet" subtitle="Add expense transactions to see breakdown." isDark={isDark} />
            )}
          </ChartCard>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className={`${sectionCardClass} lg:col-span-2`}>
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <h2 className="text-lg font-semibold">Transactions</h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search"
                  className={controlClass}
                />
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className={controlClass}
                >
                  <option value="all">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={controlClass}
                >
                  <option value="dateDesc">Newest First</option>
                  <option value="dateAsc">Oldest First</option>
                  <option value="amountDesc">Amount High-Low</option>
                  <option value="amountAsc">Amount Low-High</option>
                </select>
                <button
                  type="button"
                  onClick={() => exportTransactions('csv')}
                  className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => exportTransactions('json')}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Export JSON
                </button>
              </div>
            </div>

            {!visibleTransactions.length ? (
              <EmptyState title="No transactions found" subtitle="Try adjusting your search or filter options." isDark={isDark} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead>
                    <tr className={`border-b ${headerBorderClass}`}>
                      <th className="px-2 py-2 font-medium">Date</th>
                      <th className="px-2 py-2 font-medium">Description</th>
                      <th className="px-2 py-2 font-medium">Category</th>
                      <th className="px-2 py-2 font-medium">Type</th>
                      <th className="px-2 py-2 text-right font-medium">Amount</th>
                      {canEdit && <th className="px-2 py-2 text-right font-medium">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTransactions.map((tx) => (
                      <tr key={tx.id} className={`border-b ${rowBorderClass}`}>
                        <td className="px-2 py-2">{tx.date}</td>
                        <td className="px-2 py-2">{tx.description}</td>
                        <td className="px-2 py-2">{tx.category}</td>
                        <td className="px-2 py-2">
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${
                              tx.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {tx.type}
                          </span>
                        </td>
                        <td className="px-2 py-2 text-right font-medium">{currency.format(tx.amount)}</td>
                        {canEdit && (
                          <td className="px-2 py-2 text-right">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(tx)}
                                className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(tx.id)}
                                className="rounded-md bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold">Insights</h2>
              <ul className={`mt-3 space-y-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {insights.map((item) => (
                  <li key={item} className={`rounded-lg p-3 ${tagTone}`}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold">Admin Actions</h2>
              <p className={`mt-1 text-sm ${subtleTextClass}`}>
                {canEdit
                  ? 'You can add, edit, and delete transactions.'
                  : 'Switch to admin role to manage transactions.'}
              </p>
              <form className="mt-4 space-y-2" onSubmit={handleSubmitTransaction}>
                <input
                  type="date"
                  value={newTx.date}
                  onChange={(e) => setNewTx((prev) => ({ ...prev, date: e.target.value }))}
                  disabled={!canEdit}
                  className={`w-full ${controlClass} ${disabledControlClass}`}
                />
                <input
                  type="text"
                  value={newTx.description}
                  onChange={(e) => setNewTx((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Description"
                  disabled={!canEdit}
                  className={`w-full ${controlClass} ${disabledControlClass}`}
                />
                <input
                  type="text"
                  value={newTx.category}
                  onChange={(e) => setNewTx((prev) => ({ ...prev, category: e.target.value }))}
                  placeholder="Category"
                  disabled={!canEdit}
                  className={`w-full ${controlClass} ${disabledControlClass}`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newTx.type}
                    onChange={(e) => setNewTx((prev) => ({ ...prev, type: e.target.value }))}
                    disabled={!canEdit}
                    className={`${controlClass} ${disabledControlClass}`}
                  >
                    <option value="income">income</option>
                    <option value="expense">expense</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={newTx.amount}
                    onChange={(e) => setNewTx((prev) => ({ ...prev, amount: e.target.value }))}
                    placeholder="Amount"
                    disabled={!canEdit}
                    className={`${controlClass} ${disabledControlClass}`}
                  />
                </div>
                {formError && <p className="text-sm font-medium text-rose-500">{formError}</p>}
                <button
                  type="submit"
                  disabled={!canEdit}
                  className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {editingId ? 'Update Transaction' : 'Add Transaction'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className={
                      isDark
                        ? 'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-100'
                        : 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700'
                    }
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>
          </div>
        </section>

        <section className={`${sectionCardClass} mt-6`}>
          <h2 className="text-lg font-semibold">Monthly Income vs Expense</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      {toast && (
        <div className="fixed bottom-4 right-4 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value, tone, isDark }) {
  const toneStyles = {
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
  }
  return (
    <article className={isDark ? 'rounded-2xl bg-slate-900 p-5 shadow-sm' : 'rounded-2xl bg-white p-5 shadow-sm'}>
      <p className={isDark ? 'text-sm text-slate-400' : 'text-sm text-slate-500'}>{label}</p>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <span className={`mt-3 inline-block rounded-full px-2 py-1 text-xs font-semibold ${toneStyles[tone]}`}>{label}</span>
    </article>
  )
}

function ChartCard({ title, children, isDark }) {
  return (
    <article className={isDark ? 'rounded-2xl bg-slate-900 p-5 shadow-sm' : 'rounded-2xl bg-white p-5 shadow-sm'}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </article>
  )
}

function EmptyState({ title, subtitle, isDark }) {
  return (
    <div
      className={
        isDark
          ? 'flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-800 text-center'
          : 'flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center'
      }
    >
      <p className={isDark ? 'font-medium text-slate-200' : 'font-medium text-slate-700'}>{title}</p>
      <p className={isDark ? 'mt-1 text-sm text-slate-400' : 'mt-1 text-sm text-slate-500'}>{subtitle}</p>
    </div>
  )
}

export default App
