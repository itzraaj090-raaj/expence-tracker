import { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer
} from "recharts";

import "./index.css";

function App() {
  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses")) || [];
  });

  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    date: ""
  });

  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (e) => {
    e.preventDefault();

    if (!form.title || !form.amount || !form.date) {
      alert("Please fill all fields");
      return;
    }

    const newExpense = {
      id: Date.now(),
      title: form.title,
      amount: Number(form.amount),
      category: form.category,
      date: form.date
    };

    setExpenses([...expenses, newExpense]);

    setForm({
      title: "",
      amount: "",
      category: "Food",
      date: ""
    });
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter((item) => item.id !== id));
  };

  const filteredExpenses =
    filter === "All"
      ? expenses
      : expenses.filter((item) => item.category === filter);

  const totalExpense = filteredExpenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  // Category data
  const categoryData = [];

  const categories = [
    "Food",
    "Travel",
    "Shopping",
    "Bills",
    "Education",
    "Other"
  ];

  categories.forEach((category) => {
    const total = expenses
      .filter((item) => item.category === category)
      .reduce((sum, item) => sum + item.amount, 0);

    if (total > 0) {
      categoryData.push({
        name: category,
        value: total
      });
    }
  });

  // Income vs Expense
  const barData = [
    {
      name: "Money",
      Income: 50000,
      Expense: expenses.reduce(
        (sum, item) => sum + item.amount,
        0
      )
    }
  ];

  // Daily expenses
  const dailyData = {};

  expenses.forEach((item) => {
    if (!dailyData[item.date]) {
      dailyData[item.date] = 0;
    }

    dailyData[item.date] += item.amount;
  });

  const lineData = Object.keys(dailyData).map((date) => ({
    date,
    expense: dailyData[date]
  }));

  // CSV Export
  const exportCSV = () => {
    let csv = "Title,Amount,Category,Date\n";

    expenses.forEach((item) => {
      csv += `${item.title},${item.amount},${item.category},${item.date}\n`;
    });

    const blob = new Blob([csv], {
      type: "text/csv"
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <h1>Expense Tracker</h1>

      {/* Add Expense */}
      <div className="card">
        <h2>Add Expense</h2>

        <form onSubmit={addExpense} className="expense-form">
          <input
            type="text"
            placeholder="Expense title"
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value
              })
            }
          />

          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) =>
              setForm({
                ...form,
                amount: e.target.value
              })
            }
          />

          <select
            value={form.category}
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value
              })
            }
          >
            {categories.map((category) => (
              <option key={category}>
                {category}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={form.date}
            onChange={(e) =>
              setForm({
                ...form,
                date: e.target.value
              })
            }
          />

          <button type="submit">Add Expense</button>
        </form>
      </div>

      {/* Summary */}
      <div className="summary">
        <div>
          <h3>Total Expenses</h3>
          <h2>₹{totalExpense}</h2>
        </div>

        <div>
          <h3>Total Records</h3>
          <h2>{filteredExpenses.length}</h2>
        </div>
      </div>

      {/* Filter */}
      <div className="card">
        <h2>Category Filter</h2>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <button onClick={exportCSV}>
          Export CSV
        </button>
      </div>

      {/* Expense List */}
      <div className="card">
        <h2>Expense List</h2>

        {filteredExpenses.length === 0 ? (
          <p>No expenses found.</p>
        ) : (
          filteredExpenses.map((item) => (
            <div className="expense-item" key={item.id}>
              <div>
                <b>{item.title}</b>
                <p>
                  {item.category} | {item.date}
                </p>
              </div>

              <div>
                <strong>₹{item.amount}</strong>

                <button
                  onClick={() => deleteExpense(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pie Chart */}
      <div className="card chart">
        <h2>Expenses by Category</h2>

        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              outerRadius={100}
              label
            >
              {categoryData.map((_, index) => (
                <Cell key={index} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart */}
      <div className="card chart">
        <h2>Income vs Expense</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="name" />
            <YAxis />

            <Tooltip />

            <Legend />

            <Bar
              dataKey="Income"
              fill="#28a745"
            />

            <Bar
              dataKey="Expense"
              fill="#dc3545"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Line Chart */}
      <div className="card chart">
        <h2>Daily Expense Trend</h2>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="date" />
            <YAxis />

            <Tooltip />

            <Legend />

            <Line
              type="monotone"
              dataKey="expense"
              stroke="#007bff"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default App;