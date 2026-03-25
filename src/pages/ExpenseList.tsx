import { AppLayout } from "@/components/layout/AppLayout";
import { useExpenses } from "@/hooks/use-app-data";
import { ExpenseCard } from "@/components/ExpenseCard";
import { Link } from "wouter";
import { Plus, Search, Filter } from "lucide-react";
import { useState } from "react";

export default function ExpenseList() {
  const [search, setSearch] = useState("");
  const { data: expenses, isLoading } = useExpenses({ search });

  return (
    <AppLayout>
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Transactions</h1>
            <p className="text-muted-foreground mt-1">All your past expenses.</p>
          </div>
          <Link href="/expenses/add">
            <div className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-accent text-white shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all cursor-pointer">
              <Plus className="w-5 h-5" />
              Add Expense
            </div>
          </Link>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-card border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
            />
          </div>
          <button className="px-4 py-3 bg-card border-2 border-border rounded-xl hover:bg-muted transition-colors flex items-center justify-center">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="glass-card p-2 sm:p-4 rounded-3xl min-h-[400px]">
          {isLoading ? (
            <div className="flex justify-center p-12">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : expenses && expenses.length > 0 ? (
            <div className="space-y-2">
              {expenses.map((expense) => (
                <ExpenseCard key={expense.id} expense={expense} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-4">
                <Search className="w-10 h-10 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-xl font-bold">No transactions found</h3>
              <p className="text-muted-foreground mt-2 max-w-sm">
                Try adjusting your search filters or add a new expense to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
