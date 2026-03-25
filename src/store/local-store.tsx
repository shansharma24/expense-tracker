import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  notes: string | null;
  createdAt: string;
};

export type Budget = {
  monthlyLimit: number;
  categoryLimits: Record<string, number>;
};

export type CategoryStat = {
  category: string;
  total: number;
  percentage: number;
  count: number;
};

export type WeeklyDataPoint = { day: string; amount: number };
export type MonthlyDataPoint = { week: string; amount: number };

export type SpendingStats = {
  todayTotal: number;
  monthTotal: number;
  remainingBudget: number;
  categoryBreakdown: CategoryStat[];
  weeklyTrend: WeeklyDataPoint[];
  monthlyTrend: MonthlyDataPoint[];
};

export type Insight = {
  id: string;
  message: string;
  type: "warning" | "positive" | "neutral" | "alert";
  category: string | null;
};

const SEED_EXPENSES: Expense[] = [
  { id: 1, title: "Lunch at Canteen", amount: 120, category: "Food", date: today(), paymentMethod: "Cash", notes: "Dal rice combo", createdAt: new Date().toISOString() },
  { id: 2, title: "Auto to College", amount: 45, category: "Transport", date: today(), paymentMethod: "Cash", notes: null, createdAt: new Date().toISOString() },
  { id: 3, title: "Spotify Premium", amount: 119, category: "Entertainment", date: daysAgo(1), paymentMethod: "Card", notes: "Monthly subscription", createdAt: new Date().toISOString() },
  { id: 4, title: "Medicine", amount: 350, category: "Health", date: daysAgo(1), paymentMethod: "UPI", notes: "Vitamin D tablets", createdAt: new Date().toISOString() },
  { id: 5, title: "Dinner - Zomato", amount: 280, category: "Food", date: daysAgo(2), paymentMethod: "UPI", notes: "Order for two", createdAt: new Date().toISOString() },
  { id: 6, title: "Electricity Bill", amount: 1200, category: "Bills", date: daysAgo(3), paymentMethod: "UPI", notes: "March bill", createdAt: new Date().toISOString() },
  { id: 7, title: "Amazon - Books", amount: 499, category: "Shopping", date: daysAgo(4), paymentMethod: "Card", notes: "Programming books", createdAt: new Date().toISOString() },
  { id: 8, title: "Uber Ride", amount: 180, category: "Transport", date: daysAgo(4), paymentMethod: "UPI", notes: "To airport", createdAt: new Date().toISOString() },
  { id: 9, title: "Online Course", amount: 999, category: "Education", date: daysAgo(5), paymentMethod: "Card", notes: "React course", createdAt: new Date().toISOString() },
  { id: 10, title: "Grocery Shopping", amount: 650, category: "Food", date: daysAgo(5), paymentMethod: "UPI", notes: "Weekly groceries", createdAt: new Date().toISOString() },
  { id: 11, title: "Netflix", amount: 149, category: "Entertainment", date: daysAgo(6), paymentMethod: "Card", notes: "Monthly subscription", createdAt: new Date().toISOString() },
  { id: 12, title: "Coffee Shop", amount: 85, category: "Food", date: daysAgo(6), paymentMethod: "Cash", notes: "Cappuccino", createdAt: new Date().toISOString() },
  { id: 13, title: "Bus Pass", amount: 200, category: "Transport", date: daysAgo(7), paymentMethod: "Cash", notes: "Monthly pass", createdAt: new Date().toISOString() },
  { id: 14, title: "Internet Bill", amount: 799, category: "Bills", date: daysAgo(8), paymentMethod: "UPI", notes: "Broadband", createdAt: new Date().toISOString() },
  { id: 15, title: "Breakfast - Udupi", amount: 95, category: "Food", date: daysAgo(8), paymentMethod: "Cash", notes: "Idli sambar", createdAt: new Date().toISOString() },
  { id: 16, title: "Movie Tickets", amount: 450, category: "Entertainment", date: daysAgo(9), paymentMethod: "Card", notes: "2 tickets", createdAt: new Date().toISOString() },
  { id: 17, title: "Stationery", amount: 120, category: "Education", date: daysAgo(10), paymentMethod: "Cash", notes: "Notebooks and pens", createdAt: new Date().toISOString() },
  { id: 18, title: "Salon", amount: 250, category: "Shopping", date: daysAgo(11), paymentMethod: "Cash", notes: "Haircut", createdAt: new Date().toISOString() },
  { id: 19, title: "Tiffin Services", amount: 1800, category: "Food", date: daysAgo(12), paymentMethod: "UPI", notes: "Monthly tiffin", createdAt: new Date().toISOString() },
  { id: 20, title: "Doctor Visit", amount: 500, category: "Health", date: daysAgo(13), paymentMethod: "Cash", notes: "General checkup", createdAt: new Date().toISOString() },
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function computeStats(expenses: Expense[], budget: Budget): SpendingStats {
  const todayStr = today();
  const firstOfMonth = todayStr.slice(0, 8) + "01";

  const monthExpenses = expenses.filter(e => e.date >= firstOfMonth);
  const todayExpenses = expenses.filter(e => e.date === todayStr);

  const todayTotal = todayExpenses.reduce((s, e) => s + e.amount, 0);
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const remainingBudget = Math.max(0, budget.monthlyLimit - monthTotal);

  const catMap = new Map<string, number>();
  for (const e of monthExpenses) {
    catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
  }
  const categoryBreakdown: CategoryStat[] = Array.from(catMap.entries()).map(([category, total]) => ({
    category,
    total,
    percentage: monthTotal > 0 ? Math.round((total / monthTotal) * 100) : 0,
    count: monthExpenses.filter(e => e.category === category).length,
  }));

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const weeklyTrend: WeeklyDataPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const amt = expenses.filter(e => e.date === ds).reduce((s, e) => s + e.amount, 0);
    weeklyTrend.push({ day: dayNames[d.getDay()], amount: amt });
  }

  const monthlyTrend: MonthlyDataPoint[] = [];
  for (let w = 1; w <= 4; w++) {
    const s = (w - 1) * 7 + 1;
    const e2 = w * 7;
    const amt = monthExpenses
      .filter(e => { const d = parseInt(e.date.slice(8, 10)); return d >= s && d <= e2; })
      .reduce((s2, e) => s2 + e.amount, 0);
    monthlyTrend.push({ week: `Week ${w}`, amount: amt });
  }

  return { todayTotal, monthTotal, remainingBudget, categoryBreakdown, weeklyTrend, monthlyTrend };
}

function computeInsights(expenses: Expense[], budget: Budget): Insight[] {
  const todayStr = today();
  const firstOfMonth = todayStr.slice(0, 8) + "01";
  const now = new Date();

  const monthExpenses = expenses.filter(e => e.date >= firstOfMonth);
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const currWeekStart = new Date(now);
  currWeekStart.setDate(now.getDate() - 6);
  const prevWeekStart = new Date(now);
  prevWeekStart.setDate(now.getDate() - 13);
  const prevWeekEnd = new Date(now);
  prevWeekEnd.setDate(now.getDate() - 7);

  const cwStr = currWeekStart.toISOString().slice(0, 10);
  const pwStr = prevWeekStart.toISOString().slice(0, 10);
  const pwEndStr = prevWeekEnd.toISOString().slice(0, 10);

  const currWeekTotal = expenses.filter(e => e.date >= cwStr).reduce((s, e) => s + e.amount, 0);
  const prevWeekTotal = expenses.filter(e => e.date >= pwStr && e.date <= pwEndStr).reduce((s, e) => s + e.amount, 0);

  const insights: Insight[] = [];

  if (monthTotal > budget.monthlyLimit) {
    insights.push({ id: "budget-exceeded", message: `You've exceeded your monthly budget of ₹${budget.monthlyLimit.toLocaleString()}! Spent ₹${Math.round(monthTotal).toLocaleString()} this month.`, type: "alert", category: null });
  } else if (monthTotal > budget.monthlyLimit * 0.85) {
    insights.push({ id: "budget-near", message: `You've used ${Math.round((monthTotal / budget.monthlyLimit) * 100)}% of your monthly budget. Spend carefully!`, type: "warning", category: null });
  }

  if (prevWeekTotal > 0 && currWeekTotal > prevWeekTotal * 1.25) {
    const pct = Math.round(((currWeekTotal - prevWeekTotal) / prevWeekTotal) * 100);
    insights.push({ id: "week-spike", message: `You spent ${pct}% more than last week. Consider reviewing recent expenses.`, type: "warning", category: null });
  } else if (prevWeekTotal > 0 && currWeekTotal < prevWeekTotal * 0.8) {
    insights.push({ id: "week-savings", message: `Great job! You're spending less than last week. Keep it up!`, type: "positive", category: null });
  }

  const catMap = new Map<string, number>();
  for (const e of monthExpenses) catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);

  if (monthTotal > 0) {
    for (const [cat, total] of catMap.entries()) {
      const pct = (total / monthTotal) * 100;
      if (cat === "Food" && pct > 35) {
        insights.push({ id: "food-high", message: `Food takes ${Math.round(pct)}% of your spending. Try meal planning to reduce costs.`, type: "warning", category: "Food" });
      }
      if (cat === "Entertainment" && pct > 20) {
        insights.push({ id: "ent-high", message: `Entertainment is ${Math.round(pct)}% of spending. Consider cutting subscriptions to save ₹${Math.round(total * 0.3).toLocaleString()}/month.`, type: "neutral", category: "Entertainment" });
      }
      const catLimit = budget.categoryLimits[cat];
      if (catLimit && total > catLimit) {
        insights.push({ id: `cat-over-${cat}`, message: `${cat} budget exceeded! Spent ₹${Math.round(total).toLocaleString()} vs limit ₹${catLimit.toLocaleString()}.`, type: "alert", category: cat });
      } else if (catLimit && total > catLimit * 0.8) {
        insights.push({ id: `cat-near-${cat}`, message: `${cat} spending is at ${Math.round((total / catLimit) * 100)}% of your ₹${catLimit.toLocaleString()} limit.`, type: "warning", category: cat });
      }
    }
  }

  if (monthTotal > 0 && monthTotal < budget.monthlyLimit * 0.5 && new Date().getDate() > 15) {
    insights.push({ id: "on-track", message: `Your spending is well balanced! On track to save ₹${Math.round(budget.monthlyLimit - monthTotal).toLocaleString()} this month.`, type: "positive", category: null });
  }

  if (insights.length === 0) {
    insights.push({ id: "no-data", message: "Add some expenses to get personalized financial insights from your AI coach!", type: "neutral", category: null });
  }

  return insights.slice(0, 5);
}

type StoreCtx = {
  expenses: Expense[];
  budget: Budget;
  addExpense: (data: Omit<Expense, "id" | "createdAt">) => Expense;
  updateExpense: (id: number, data: Omit<Expense, "id" | "createdAt">) => Expense | null;
  deleteExpense: (id: number) => void;
  saveBudget: (b: Budget) => void;
  clearAll: () => void;
  getStats: () => SpendingStats;
  getInsights: () => Insight[];
};

const StoreContext = createContext<StoreCtx | null>(null);

const DEFAULT_BUDGET: Budget = { monthlyLimit: 10000, categoryLimits: {} };

export function LocalStoreProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const raw = localStorage.getItem("et_expenses");
      return raw ? JSON.parse(raw) : SEED_EXPENSES;
    } catch { return SEED_EXPENSES; }
  });

  const [budget, setBudget] = useState<Budget>(() => {
    try {
      const raw = localStorage.getItem("et_budget");
      return raw ? JSON.parse(raw) : DEFAULT_BUDGET;
    } catch { return DEFAULT_BUDGET; }
  });

  const [nextId, setNextId] = useState<number>(() => {
    try {
      const raw = localStorage.getItem("et_next_id");
      return raw ? parseInt(raw) : SEED_EXPENSES.length + 1;
    } catch { return SEED_EXPENSES.length + 1; }
  });

  useEffect(() => {
    localStorage.setItem("et_expenses", JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem("et_budget", JSON.stringify(budget));
  }, [budget]);

  useEffect(() => {
    localStorage.setItem("et_next_id", String(nextId));
  }, [nextId]);

  const addExpense = useCallback((data: Omit<Expense, "id" | "createdAt">): Expense => {
    const expense: Expense = { ...data, id: nextId, createdAt: new Date().toISOString() };
    setExpenses(prev => [expense, ...prev]);
    setNextId(n => n + 1);
    return expense;
  }, [nextId]);

  const updateExpense = useCallback((id: number, data: Omit<Expense, "id" | "createdAt">): Expense | null => {
    let updated: Expense | null = null;
    setExpenses(prev => prev.map(e => {
      if (e.id === id) { updated = { ...data, id, createdAt: e.createdAt }; return updated; }
      return e;
    }));
    return updated;
  }, []);

  const deleteExpense = useCallback((id: number) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const saveBudget = useCallback((b: Budget) => {
    setBudget(b);
  }, []);

  const clearAll = useCallback(() => {
    setExpenses([]);
    setBudget(DEFAULT_BUDGET);
    setNextId(1);
  }, []);

  const getStats = useCallback(() => computeStats(expenses, budget), [expenses, budget]);
  const getInsights = useCallback(() => computeInsights(expenses, budget), [expenses, budget]);

  return (
    <StoreContext.Provider value={{ expenses, budget, addExpense, updateExpense, deleteExpense, saveBudget, clearAll, getStats, getInsights }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useLocalStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useLocalStore must be used within LocalStoreProvider");
  return ctx;
}
