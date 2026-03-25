import { AppLayout } from "@/components/layout/AppLayout";
import { useStats, useInsights, useExpenses } from "@/hooks/use-app-data";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowUpRight, ArrowDownRight, Wallet, Plus, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { ExpenseCard } from "@/components/ExpenseCard";
import { InsightCard } from "@/components/InsightCard";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: insights, isLoading: insightsLoading } = useInsights();
  const { data: expenses, isLoading: expensesLoading } = useExpenses({ search: "" });

  if (statsLoading || expensesLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AppLayout>
    );
  }

  const recentExpenses = expenses?.slice(0, 5) || [];

  return (
    <AppLayout>
      <div className="space-y-8 pb-12">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Overview</h1>
            <p className="text-muted-foreground mt-1">Here's your financial summary for this month.</p>
          </div>
          <Link href="/expenses/add">
            <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer">
              <Plus className="w-5 h-5" />
              Add Expense
            </div>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 rounded-3xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-bl-full -z-10" />
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                <Wallet className="w-6 h-6" />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                <ArrowDownRight className="w-3 h-3" />
                12% less
              </span>
            </div>
            <p className="text-muted-foreground text-sm font-medium">Month Total</p>
            <h2 className="text-4xl font-display font-bold text-foreground mt-1 tracking-tight">
              {formatCurrency(stats?.monthTotal || 0)}
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-6 rounded-3xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-bl-full -z-10" />
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-accent/10 rounded-2xl text-accent">
                <ArrowUpRight className="w-6 h-6" />
              </div>
            </div>
            <p className="text-muted-foreground text-sm font-medium">Today's Spend</p>
            <h2 className="text-4xl font-display font-bold text-foreground mt-1 tracking-tight">
              {formatCurrency(stats?.todayTotal || 0)}
            </h2>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl relative overflow-hidden bg-gradient-to-br from-primary to-accent text-white shadow-xl shadow-primary/20"
          >
            <img src={`${import.meta.env.BASE_URL}images/hero-mesh.png`} className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50" alt="" />
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl text-white">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>
              <p className="text-white/80 text-sm font-medium">Remaining Budget</p>
              <h2 className="text-4xl font-display font-bold mt-1 tracking-tight">
                {formatCurrency(stats?.remainingBudget || 0)}
              </h2>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 rounded-3xl">
              <h3 className="text-lg font-bold mb-6">Spending Trend</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.monthlyTrend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number) => [formatCurrency(value), 'Amount']}
                    />
                    <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Expenses */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Recent Transactions</h3>
                <Link href="/expenses">
                  <span className="text-sm font-semibold text-primary hover:underline cursor-pointer">View All</span>
                </Link>
              </div>
              <div className="space-y-3">
                {recentExpenses.length > 0 ? (
                  recentExpenses.map((expense) => (
                    <ExpenseCard key={expense.id} expense={expense} />
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground glass-card rounded-2xl">
                    No transactions yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI Coach Sidebar */}
          <div className="space-y-6">
            <div className="glass-card p-6 rounded-3xl bg-gradient-to-b from-card to-card/50 relative overflow-hidden border-t border-primary/20">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary shadow-lg shadow-primary/20">
                  <img src={`${import.meta.env.BASE_URL}images/ai-avatar.png`} alt="AI Coach" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">Financial Coach</h3>
                  <p className="text-xs text-primary font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> AI Analysis Active
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                {insightsLoading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="animate-pulse flex space-x-4 p-4 border rounded-xl">
                      <div className="rounded-full bg-muted h-10 w-10"></div>
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-2 bg-muted rounded w-3/4"></div>
                        <div className="h-2 bg-muted rounded w-5/6"></div>
                      </div>
                    </div>
                  ))
                ) : insights && insights.length > 0 ? (
                  insights.map((insight, i) => (
                    <InsightCard key={insight.id} insight={insight} delay={i * 0.1} />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No insights available right now.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
