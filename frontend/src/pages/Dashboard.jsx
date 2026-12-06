
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

import "../App.css";

const API = "http://localhost:5000/api/expenses";

const COLORS = [
  "#254875",
  "#4F8EDC",
  "#8B6BD6",
  "#22A589",
  "#E8A23A",
  "#E36B75"
];

const menuItems = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "add", icon: "＋", label: "Add Expense" },
  { id: "history", icon: "▤", label: "Expense History" },
  { id: "category", icon: "◉", label: "Category Analytics" },
  { id: "monthly", icon: "▥", label: "Monthly Analytics" }
];

function Dashboard() {
  const navigate = useNavigate();
  const profileRef = useRef(null);

  const [activePage, setActivePage] = useState("dashboard");
  const [expenses, setExpenses] = useState([]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [profileOpen, setProfileOpen] = useState(false);

  // Get logged-in user information
  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      return {};
    }
  };

  const user = getUser();

  const userName = user.name || "User";
  const userEmail = user.email || "Email not available";

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  // JWT configuration
  const authConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    }
  });

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Fetch expenses
  const fetchExpenses = async () => {
    if (!localStorage.getItem("token")) {
      handleLogout();
      return;
    }

    try {
      const response = await axios.get(API, authConfig());
      setExpenses(response.data);
    } catch (error) {
      console.error("Unable to fetch expenses:", error);

      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Dashboard calculations
  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const categories = new Set(
    expenses.map((expense) => expense.category)
  ).size;

  // Category analytics
  const categoryData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const name = expense.category || "Other";

      totals[name] =
        (totals[name] || 0) + Number(expense.amount || 0);
    });

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value
    }));
  }, [expenses]);

  // Monthly analytics
  const monthlyData = useMemo(() => {
    const totals = {};

    expenses.forEach((expense) => {
      const date = new Date(expense.date);

      if (isNaN(date.getTime())) return;

      const month = date.toLocaleString("en-IN", {
        month: "short",
        year: "numeric"
      });

      totals[month] =
        (totals[month] || 0) + Number(expense.amount || 0);
    });

    return Object.entries(totals).map(([month, amount]) => ({
      month,
      amount
    }));
  }, [expenses]);

  // Clear form
  const clearForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setDescription("");
    setEditingId(null);
  };

  // Add or update expense
  const saveExpense = async (e) => {
    e.preventDefault();

    const expenseData = {
      title,
      amount: Number(amount),
      category,
      description
    };

    try {
      if (editingId) {
        await axios.put(
          `${API}/${editingId}`,
          expenseData,
          authConfig()
        );

        alert("Expense updated successfully!");
      } else {
        await axios.post(
          API,
          expenseData,
          authConfig()
        );

        alert("Expense added successfully!");
      }

      clearForm();
      await fetchExpenses();
      setActivePage("history");

    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        handleLogout();
      } else {
        alert(
          error.response?.data?.message ||
          "Unable to save expense."
        );
      }
    }
  };

  // Edit expense
  const editExpense = (expense) => {
    setEditingId(expense._id);
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDescription(expense.description || "");

    setActivePage("add");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    clearForm();
    setActivePage("history");
  };

  // Delete expense
  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`, authConfig());

      await fetchExpenses();

      alert("Expense deleted successfully!");

    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        handleLogout();
      } else {
        alert(
          error.response?.data?.message ||
          "Unable to delete expense."
        );
      }
    }
  };

  // Expense table
  const expenseTable = (
    <div className="table-wrapper">

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">₹</div>
          <h3>No expenses found</h3>
          <p>Add your first expense to get started.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Expense Name</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {expenses.map((expense) => (
              <tr key={expense._id}>
                <td>
                  <strong>{expense.title}</strong>
                  <small>{expense.description}</small>
                </td>

                <td>
                  <span className="category">
                    {expense.category}
                  </span>
                </td>

                <td className="amount">
                  ₹{Number(expense.amount).toFixed(2)}
                </td>

                <td>
                  {expense.date
                    ? new Date(expense.date).toLocaleDateString("en-IN")
                    : "-"}
                </td>

                <td className="actions">
                  <button
                    className="edit-btn"
                    onClick={() => editExpense(expense)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  );

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="brand-icon">₹</div>

          <div>
            <h2>Expense Manager</h2>
            <p>Personal Finance</p>
          </div>
        </div>

        <div className="menu-heading">MAIN MENU</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={
                activePage === item.id
                  ? "nav-item active"
                  : "nav-item"
              }
              onClick={() => {
                if (editingId && item.id !== "add") {
                  clearForm();
                }

                setActivePage(item.id);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-icon">✓</div>

          <div>
            <strong>Expense Tracker</strong>
            <p>MERN Stack Application</p>
          </div>
        </div>

      </aside>

      {/* MAIN AREA */}

      <div className="main-area">

        {/* TOPBAR */}

        <header className="topbar">

          <div>
            <h3>
              {activePage === "profile"
                ? "My Profile"
                : menuItems.find(
                    (item) => item.id === activePage
                  )?.label}
            </h3>

            <p>Personal Finance Management System</p>
          </div>

          <div className="topbar-right">

            <span className="status">
              ● System Active
            </span>

            {/* PROFILE BUTTON */}

            <div className="profile-menu-wrap" ref={profileRef}>

              <button
                type="button"
                className="profile-trigger"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
              >
                <div className="profile-avatar">
                  {initials || "U"}
                </div>

                <div className="profile-identity">
                  <strong>{userName}</strong>
                  <small>{userEmail}</small>
                </div>

                <span className="profile-chevron">
                  {profileOpen ? "⌃" : "⌄"}
                </span>
              </button>

              {/* PROFILE DROPDOWN */}

              {profileOpen && (
                <div className="profile-dropdown">

                  <div className="dropdown-heading">
                    My Account
                  </div>

                  <div className="dropdown-user">

                    <div className="profile-avatar small-avatar">
                      {initials || "U"}
                    </div>

                    <div>
                      <strong>{userName}</strong>
                      <small>{userEmail}</small>
                    </div>

                  </div>

                  <div className="dropdown-divider" />

                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      setActivePage("profile");
                    }}
                  >
                    <span>👤</span>
                    My Profile
                  </button>

                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      alert("Settings will be available in a future update.");
                    }}
                  >
                    <span>⚙</span>
                    Settings
                  </button>

                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setProfileOpen(false);
                      alert("Please contact your application administrator for support.");
                    }}
                  >
                    <span>ⓘ</span>
                    Help & Support
                  </button>

                  <div className="dropdown-divider" />

                  <button
                    className="dropdown-item logout-item"
                    onClick={handleLogout}
                  >
                    <span>↪</span>
                    Sign out
                  </button>

                </div>
              )}

            </div>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <main className="content">

          {/* PROFILE PAGE */}

          {activePage === "profile" && (
            <>
              <div className="page-heading">
                <h1>My Profile</h1>
                <p>
                  View your personal account information.
                </p>
              </div>

              <section className="section-card profile-page-card">

                <div className="profile-page-header">

                  <div className="profile-page-avatar">
                    {initials || "U"}
                  </div>

                  <div>
                    <h2>{userName}</h2>
                    <p>{userEmail}</p>

                    <span className="profile-account-badge">
                      Personal Account
                    </span>
                  </div>

                </div>

                <div className="profile-details">

                  <h3>Personal Information</h3>

                  <div className="profile-detail-row">
                    <span>Full Name</span>
                    <strong>{userName}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Email Address</span>
                    <strong>{userEmail}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Account Type</span>
                    <strong>Personal User</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Total Transactions</span>
                    <strong>{expenses.length}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Total Expenses</span>
                    <strong>₹{total.toFixed(2)}</strong>
                  </div>

                </div>

                <button
                  className="primary-btn"
                  onClick={() => setActivePage("dashboard")}
                >
                  ← Back to Dashboard
                </button>

              </section>
            </>
          )}

          {/* DASHBOARD PAGE */}

          {activePage === "dashboard" && (
            <>
              <div className="page-heading">
                <h1>Dashboard Overview</h1>
                <p>
                  Monitor your spending and financial activities.
                </p>
              </div>

              <section className="dashboard">

                <div className="stat-card total-card">
                  <div className="stat-icon">₹</div>
                  <p>Total Expenses</p>
                  <h2>₹{total.toFixed(2)}</h2>
                  <span>Overall spending</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon blue">▤</div>
                  <p>Total Transactions</p>
                  <h2>{expenses.length}</h2>
                  <span>Recorded expenses</span>
                </div>

                <div className="stat-card">
                  <div className="stat-icon purple">▦</div>
                  <p>Categories Used</p>
                  <h2>{categories}</h2>
                  <span>Expense categories</span>
                </div>

              </section>

              <section className="section-card">

                <div className="section-heading">
                  <div>
                    <h2>Recent Expenses</h2>
                    <p>Your latest recorded transactions.</p>
                  </div>

                  <button
                    className="secondary-btn"
                    onClick={() => setActivePage("history")}
                  >
                    View All
                  </button>
                </div>

                {expenseTable}

              </section>
            </>
          )}

          {/* ADD EXPENSE PAGE */}

          {activePage === "add" && (
            <>
              <div className="page-heading">
                <h1>
                  {editingId ? "Edit Expense" : "Add New Expense"}
                </h1>

                <p>
                  {editingId
                    ? "Update your existing expense details."
                    : "Enter your expense information below."}
                </p>
              </div>

              <section className="section-card">

                <form onSubmit={saveExpense} className="expense-form">

                  <div className="form-group">
                    <label>Expense Name</label>

                    <input
                      type="text"
                      placeholder="Enter expense name"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Amount (₹)</label>

                    <input
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Category</label>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      <option>Food</option>
                      <option>Travel</option>
                      <option>Shopping</option>
                      <option>Education</option>
                      <option>Bills</option>
                      <option>Health</option>
                      <option>Entertainment</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Description</label>

                    <input
                      type="text"
                      placeholder="Enter description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className="form-actions">

                    <button type="submit" className="primary-btn">
                      {editingId
                        ? "Update Expense"
                        : "+ Add Expense"}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        className="cancel-btn"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    )}

                  </div>

                </form>

              </section>
            </>
          )}

          {/* EXPENSE HISTORY */}

          {activePage === "history" && (
            <>
              <div className="page-heading">
                <h1>Expense History</h1>
                <p>View, edit and delete your transactions.</p>
              </div>

              <section className="section-card">
                {expenseTable}
              </section>
            </>
          )}

          {/* CATEGORY ANALYTICS */}

          {activePage === "category" && (
            <>
              <div className="page-heading">
                <h1>Category Analytics</h1>
                <p>
                  Understand your spending by expense category.
                </p>
              </div>

              <section className="section-card">

                <h2>Category-wise Expenses</h2>

                <p className="subtext">
                  Spending distribution by category.
                </p>

                {categoryData.length === 0 ? (
                  <div className="empty-state">
                    No expense data available.
                  </div>
                ) : (
                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>

                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={120}
                          label
                        >
                          {categoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          formatter={(value) =>
                            `₹${Number(value).toFixed(2)}`
                          }
                        />

                        <Legend />

                      </PieChart>
                    </ResponsiveContainer>

                  </div>
                )}

              </section>
            </>
          )}

          {/* MONTHLY ANALYTICS */}

          {activePage === "monthly" && (
            <>
              <div className="page-heading">
                <h1>Monthly Analytics</h1>
                <p>Analyze your monthly spending patterns.</p>
              </div>

              <section className="section-card">

                <h2>Monthly Expenses</h2>

                <p className="subtext">
                  Compare your monthly expenses.
                </p>

                {monthlyData.length === 0 ? (
                  <div className="empty-state">
                    No monthly expense data available.
                  </div>
                ) : (
                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="month" />

                        <YAxis />

                        <Tooltip
                          formatter={(value) =>
                            `₹${Number(value).toFixed(2)}`
                          }
                        />

                        <Bar
                          dataKey="amount"
                          fill="#254875"
                          radius={[6, 6, 0, 0]}
                        />

                      </BarChart>
                    </ResponsiveContainer>

                  </div>
                )}

              </section>
            </>
          )}

          <footer className="app-footer">
            Personal Expense Tracker | MERN Stack Mini Project
          </footer>

        </main>

      </div>

    </div>
  );
}

export default Dashboard;
