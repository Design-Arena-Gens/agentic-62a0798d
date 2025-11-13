'use client'

import { useState, useEffect } from 'react'

interface Transaction {
  id: string
  description: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string
}

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [category, setCategory] = useState('food')

  useEffect(() => {
    const saved = localStorage.getItem('transactions')
    if (saved) {
      setTransactions(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault()

    if (!description || !amount) return

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      description,
      amount: parseFloat(amount),
      type,
      category,
      date: new Date().toISOString()
    }

    setTransactions([newTransaction, ...transactions])
    setDescription('')
    setAmount('')
    setCategory('food')
  }

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id))
  }

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpense

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(num)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Expense Tracker</h1>
        <p>Track your personal finances</p>
      </div>

      <div className="summary">
        <div className="card">
          <div className="card-label">Balance</div>
          <div className="card-value">{formatCurrency(balance)}</div>
        </div>
        <div className="card">
          <div className="card-label">Income</div>
          <div className="card-value income">{formatCurrency(totalIncome)}</div>
        </div>
        <div className="card">
          <div className="card-label">Expenses</div>
          <div className="card-value expense">{formatCurrency(totalExpense)}</div>
        </div>
      </div>

      <div className="form-section">
        <h2>Add Transaction</h2>
        <form onSubmit={addTransaction} className="form">
          <div className="form-row">
            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description"
                required
              />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as 'income' | 'expense')}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="entertainment">Entertainment</option>
                <option value="utilities">Utilities</option>
                <option value="shopping">Shopping</option>
                <option value="health">Health</option>
                <option value="salary">Salary</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div></div>
            <button type="submit" className="btn btn-primary">
              Add Transaction
            </button>
          </div>
        </form>
      </div>

      <div className="expenses-section">
        <h2>Recent Transactions</h2>
        {transactions.length === 0 ? (
          <div className="empty-state">
            No transactions yet. Add your first transaction above.
          </div>
        ) : (
          <div className="expense-list">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="expense-item">
                <div className="expense-info">
                  <div className="expense-description">
                    {transaction.description}
                    <span className="category-badge">{transaction.category}</span>
                  </div>
                  <div className="expense-meta">
                    {formatDate(transaction.date)}
                  </div>
                </div>
                <div className={`expense-amount ${transaction.type}`}>
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </div>
                <button
                  onClick={() => deleteTransaction(transaction.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
