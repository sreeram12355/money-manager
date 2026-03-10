import { useState, useMemo } from "react";

const CATEGORIES = {
  income: ["Salary", "Freelance", "Investment", "Gift", "Other Income"],
  expense: ["Food", "Transport", "Housing", "Health", "Entertainment", "Shopping", "Education", "Other"],
};

const CATEGORY_ICONS = {
  Salary: "💼", Freelance: "🖥️", Investment: "📈", Gift: "🎁", "Other Income": "💰",
  Food: "🍜", Transport: "🚗", Housing: "🏠", Health: "❤️", Entertainment: "🎬",
  Shopping: "🛍️", Education: "📚", Other: "📌",
};

const formatCurrency = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const initialTransactions = [
  { id: 1, type: "income", category: "Salary", amount: 85000, note: "Monthly salary", date: "2026-03-01" },
  { id: 2, type: "expense", category: "Housing", amount: 22000, note: "Rent payment", date: "2026-03-02" },
  { id: 3, type: "expense", category: "Food", amount: 4800, note: "Groceries & dining", date: "2026-03-05" },
  { id: 4, type: "income", category: "Freelance", amount: 18000, note: "Web project", date: "2026-03-08" },
  { id: 5, type: "expense", category: "Transport", amount: 2200, note: "Fuel & cab", date: "2026-03-09" },
  { id: 6, type: "expense", category: "Entertainment", amount: 1500, note: "Movies & streaming", date: "2026-03-10" },
];

export default function MoneyManager() {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [view, setView] = useState("dashboard");
  const [filterType, setFilterType] = useState("all");
  const [form, setForm] = useState({ type: "expense", category: "Food", amount: "", note: "", date: new Date().toISOString().slice(0, 10) });
  const [formError, setFormError] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  const stats = useMemo(() => {
    const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    return { income, expense, balance };
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    const total = Object.values(map).reduce((s, v) => s + v, 0);
    return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => ({
      cat, amt, pct: total ? Math.round((amt / total) * 100) : 0
    }));
  }, [transactions]);

  const filtered = useMemo(() =>
    transactions
      .filter(t => filterType === "all" || t.type === filterType)
      .sort((a, b) => new Date(b.date) - new Date(a.date)),
    [transactions, filterType]
  );

  const handleAdd = () => {
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setFormError("Please enter a valid amount.");
      return;
    }
    if (!form.date) { setFormError("Please select a date."); return; }
    const newT = { id: Date.now(), ...form, amount: Number(form.amount) };
    setTransactions(prev => [newT, ...prev]);
    setForm({ type: "expense", category: "Food", amount: "", note: "", date: new Date().toISOString().slice(0, 10) });
    setFormError("");
    setSuccessMsg("Transaction added!");
    setTimeout(() => setSuccessMsg(""), 2500);
    setView("transactions");
  };

  const handleDelete = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    setDeleteId(null);
    setSuccessMsg("Transaction deleted.");
    setTimeout(() => setSuccessMsg(""), 2500);
  };

  const barMax = categoryBreakdown[0]?.amt || 1;

  const PALETTE = ["#f97316","#3b82f6","#22c55e","#a855f7","#ec4899","#14b8a6","#f59e0b","#ef4444"];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#e8e8f0", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
        .nav-btn { background: none; border: none; cursor: pointer; padding: 10px 18px; border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; transition: all .2s; color: #888; }
        .nav-btn.active { background: #1e1e2e; color: #e8e8f0; }
        .nav-btn:hover:not(.active) { color: #bbb; background: #14141f; }
        .card { background: #111118; border: 1px solid #1e1e2e; border-radius: 16px; }
        .pill { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .income-pill { background: #052d1a; color: #22c55e; }
        .expense-pill { background: #2d0505; color: #f87171; }
        .input-field { width: 100%; background: #0d0d15; border: 1px solid #1e1e2e; border-radius: 10px; padding: 11px 14px; color: #e8e8f0; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border .2s; }
        .input-field:focus { border-color: #3b82f6; }
        .input-field option { background: #111; }
        .btn-primary { background: linear-gradient(135deg, #3b82f6, #6366f1); border: none; border-radius: 10px; padding: 12px 28px; color: white; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity .2s; }
        .btn-primary:hover { opacity: .85; }
        .row { display: flex; align-items: center; gap: 12px; }
        .del-btn { background: none; border: none; cursor: pointer; color: #555; font-size: 16px; padding: 6px; border-radius: 8px; transition: all .2s; }
        .del-btn:hover { color: #f87171; background: #2d0505; }
        .type-toggle { display: flex; background: #0d0d15; border: 1px solid #1e1e2e; border-radius: 10px; padding: 4px; gap: 2px; }
        .type-btn { flex: 1; border: none; border-radius: 8px; padding: 9px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; background: none; color: #666; }
        .type-btn.income.active { background: #052d1a; color: #22c55e; }
        .type-btn.expense.active { background: #2d0505; color: #f87171; }
        .type-btn:hover:not(.active) { color: #bbb; }
        .filter-tab { background: none; border: none; cursor: pointer; padding: 7px 16px; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; color: #666; transition: all .2s; }
        .filter-tab.active { background: #1e1e2e; color: #e8e8f0; }
        .toast { position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); background: #1a2d1a; border: 1px solid #22c55e44; color: #22c55e; padding: 12px 24px; border-radius: 12px; font-size: 14px; font-weight: 500; z-index: 999; animation: fadeUp .3s; }
        @keyframes fadeUp { from { opacity:0; transform:translateX(-50%) translateY(10px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;z-index:100;backdrop-filter:blur(4px); }
        .modal { background:#111118;border:1px solid #1e1e2e;border-radius:18px;padding:28px;max-width:340px;width:90%;text-align:center; }
        .t-row { display:flex;align-items:center;padding:14px 16px;border-bottom:1px solid #111;transition:background .15s;gap:14px; }
        .t-row:hover { background:#0d0d15; }
        .t-row:last-child { border-bottom:none; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e1e2e", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: "#0a0a0fee", backdropFilter: "blur(12px)", zIndex: 50 }}>
        <div>
          <span style={{ fontFamily: "Syne, sans-serif", fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" }}>
            <span style={{ color: "#3b82f6" }}>₹</span> MoneyFlow
          </span>
        </div>
        <nav style={{ display: "flex", gap: 4 }}>
          {["dashboard", "transactions", "add"].map(v => (
            <button key={v} className={`nav-btn ${view === v ? "active" : ""}`} onClick={() => setView(v)}>
              {v === "dashboard" ? "📊 Overview" : v === "transactions" ? "📋 History" : "➕ Add"}
            </button>
          ))}
        </nav>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px 60px" }}>

        {/* DASHBOARD */}
        {view === "dashboard" && (
          <div>
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Financial Overview</div>
              <div style={{ color: "#555", fontSize: 14 }}>March 2026</div>
            </div>

            {/* Stat Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Balance", val: stats.balance, icon: "💎", color: stats.balance >= 0 ? "#3b82f6" : "#f87171", bg: "#0a1628" },
                { label: "Total Income", val: stats.income, icon: "📥", color: "#22c55e", bg: "#052d1a" },
                { label: "Total Expense", val: stats.expense, icon: "📤", color: "#f87171", bg: "#2d0505" },
              ].map(s => (
                <div key={s.label} className="card" style={{ padding: "20px 18px", background: s.bg, borderColor: s.color + "22" }}>
                  <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ color: "#666", fontSize: 12, fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
                  <div style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, color: s.color }}>{formatCurrency(s.val)}</div>
                </div>
              ))}
            </div>

            {/* Savings Rate */}
            <div className="card" style={{ padding: "20px", marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#aaa" }}>SAVINGS RATE</span>
                <span style={{ fontFamily: "Syne", fontSize: 15, fontWeight: 700, color: stats.income > 0 && stats.balance > 0 ? "#22c55e" : "#f87171" }}>
                  {stats.income > 0 ? Math.round((stats.balance / stats.income) * 100) : 0}%
                </span>
              </div>
              <div style={{ background: "#0d0d15", borderRadius: 6, height: 8, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${stats.income > 0 ? Math.min(100, Math.max(0, (stats.balance / stats.income) * 100)) : 0}%`, background: "linear-gradient(90deg, #3b82f6, #22c55e)", borderRadius: 6, transition: "width 0.5s" }} />
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="card" style={{ padding: "20px" }}>
              <div style={{ fontFamily: "Syne", fontSize: 15, fontWeight: 700, marginBottom: 18 }}>Spending by Category</div>
              {categoryBreakdown.length === 0 ? (
                <div style={{ color: "#444", textAlign: "center", padding: "20px 0", fontSize: 14 }}>No expense data</div>
              ) : categoryBreakdown.map(({ cat, amt, pct }, i) => (
                <div key={cat} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: 13, color: "#bbb" }}>{CATEGORY_ICONS[cat] || "📌"} {cat}</span>
                    <span style={{ fontSize: 13, color: "#888" }}>{formatCurrency(amt)} <span style={{ color: PALETTE[i % PALETTE.length], fontWeight: 700 }}>({pct}%)</span></span>
                  </div>
                  <div style={{ background: "#0d0d15", borderRadius: 4, height: 6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(amt / barMax) * 100}%`, background: PALETTE[i % PALETTE.length], borderRadius: 4, transition: "width 0.5s" }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Transactions */}
            <div className="card" style={{ marginTop: 20, overflow: "hidden" }}>
              <div style={{ padding: "16px 20px", borderBottom: "1px solid #1e1e2e", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "Syne", fontSize: 15, fontWeight: 700 }}>Recent Activity</span>
                <button onClick={() => setView("transactions")} style={{ background: "none", border: "none", color: "#3b82f6", fontSize: 13, cursor: "pointer", fontWeight: 500 }}>View all →</button>
              </div>
              {transactions.slice(0, 4).map(t => (
                <div key={t.id} className="t-row">
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: t.type === "income" ? "#052d1a" : "#2d0505", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {CATEGORY_ICONS[t.category] || "💸"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#ddd" }}>{t.category}</div>
                    <div style={{ fontSize: 12, color: "#555" }}>{t.note || "—"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: t.type === "income" ? "#22c55e" : "#f87171" }}>
                      {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                    </div>
                    <div style={{ fontSize: 11, color: "#444" }}>{formatDate(t.date)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRANSACTIONS */}
        {view === "transactions" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <div>
                <div style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800, marginBottom: 2 }}>History</div>
                <div style={{ color: "#555", fontSize: 14 }}>{filtered.length} transaction{filtered.length !== 1 ? "s" : ""}</div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {["all", "income", "expense"].map(f => (
                  <button key={f} className={`filter-tab ${filterType === f ? "active" : ""}`} onClick={() => setFilterType(f)}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="card" style={{ overflow: "hidden" }}>
              {filtered.length === 0 ? (
                <div style={{ padding: "48px", textAlign: "center", color: "#444" }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>🪹</div>
                  <div style={{ fontSize: 14 }}>No transactions found</div>
                </div>
              ) : filtered.map(t => (
                <div key={t.id} className="t-row">
                  <div style={{ width: 40, height: 40, borderRadius: 11, background: t.type === "income" ? "#052d1a" : "#2d0505", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {CATEGORY_ICONS[t.category] || "💸"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#ddd", marginBottom: 2 }}>{t.category}</div>
                    <div style={{ fontSize: 12, color: "#555" }}>{t.note || "—"} · {formatDate(t.date)}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: t.type === "income" ? "#22c55e" : "#f87171" }}>
                        {t.type === "income" ? "+" : "-"}{formatCurrency(t.amount)}
                      </div>
                      <span className={`pill ${t.type === "income" ? "income-pill" : "expense-pill"}`}>
                        {t.type === "income" ? "↑" : "↓"} {t.type}
                      </span>
                    </div>
                    <button className="del-btn" onClick={() => setDeleteId(t.id)} title="Delete">🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ADD TRANSACTION */}
        {view === "add" && (
          <div style={{ maxWidth: 480, margin: "0 auto" }}>
            <div style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Add Transaction</div>
            <div style={{ color: "#555", fontSize: 14, marginBottom: 28 }}>Record a new income or expense</div>

            <div className="card" style={{ padding: "24px" }}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Type</label>
                <div className="type-toggle">
                  {["income", "expense"].map(tp => (
                    <button key={tp} className={`type-btn ${tp} ${form.type === tp ? "active" : ""}`}
                      onClick={() => setForm(f => ({ ...f, type: tp, category: tp === "income" ? "Salary" : "Food" }))}>
                      {tp === "income" ? "📥 Income" : "📤 Expense"}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES[form.type].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Amount (₹)</label>
                  <input className="input-field" type="number" min="1" placeholder="0" value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Date</label>
                <input className="input-field" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>

              <div style={{ marginBottom: 22 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#666", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Note (optional)</label>
                <input className="input-field" type="text" placeholder="What was this for?" value={form.note}
                  onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
              </div>

              {formError && <div style={{ background: "#2d0505", border: "1px solid #f8717144", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#f87171", marginBottom: 16 }}>{formError}</div>}

              <button className="btn-primary" style={{ width: "100%" }} onClick={handleAdd}>
                Add {form.type === "income" ? "Income" : "Expense"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal">
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontFamily: "Syne", fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Transaction?</div>
            <div style={{ color: "#666", fontSize: 14, marginBottom: 24 }}>This action cannot be undone.</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, background: "#1e1e2e", border: "none", borderRadius: 10, padding: "11px", color: "#aaa", fontFamily: "DM Sans", fontSize: 14, cursor: "pointer", fontWeight: 600 }}>Cancel</button>
              <button onClick={() => handleDelete(deleteId)} style={{ flex: 1, background: "#2d0505", border: "1px solid #f8717133", borderRadius: 10, padding: "11px", color: "#f87171", fontFamily: "DM Sans", fontSize: 14, cursor: "pointer", fontWeight: 600 }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {successMsg && <div className="toast">{successMsg}</div>}
    </div>
  );
}