import { AppLayout } from "@/components/layout/AppLayout";
import { useBudget, useUpsertBudgetMutation, useStats } from "@/hooks/use-app-data";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, AlertCircle } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const budgetSchema = z.object({
  monthlyLimit: z.coerce.number().min(1, "Must be greater than 0"),
  categoryLimits: z.record(z.string(), z.coerce.number().min(0)).optional()
});

type BudgetForm = z.infer<typeof budgetSchema>;

export default function Budget() {
  const { data: budget, isLoading: budgetLoading } = useBudget();
  const { data: stats, isLoading: statsLoading } = useStats();
  const upsertMutation = useUpsertBudgetMutation();
  const { toast } = useToast();

  const { register, handleSubmit, setValue, formState: { isDirty } } = useForm<BudgetForm>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      monthlyLimit: 0,
      categoryLimits: {}
    }
  });

  useEffect(() => {
    if (budget) {
      setValue("monthlyLimit", budget.monthlyLimit);
      setValue("categoryLimits", budget.categoryLimits || {});
    }
  }, [budget, setValue]);

  const onSubmit = (data: BudgetForm) => {
    upsertMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Budget saved successfully" });
      },
      onError: (err) => {
        toast({ title: "Failed to save budget", variant: "destructive" });
      }
    });
  };

  if (budgetLoading || statsLoading) return <AppLayout><div className="p-8 text-center">Loading...</div></AppLayout>;

  const spent = stats?.monthTotal || 0;
  const limit = budget?.monthlyLimit || 1;
  const percent = Math.min((spent / limit) * 100, 100);
  const isOver = spent > limit;

  const categories = ["Food", "Transport", "Bills", "Shopping", "Entertainment", "Health", "Education", "Other"];

  return (
    <AppLayout>
      <div className="space-y-8 pb-12 max-w-4xl">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Budget Planner</h1>
          <p className="text-muted-foreground mt-1">Set limits and track your pacing.</p>
        </div>

        {/* Global Progress */}
        <div className="glass-card p-8 rounded-3xl relative overflow-hidden">
          {isOver && <div className="absolute inset-0 bg-destructive/5 pointer-events-none" />}
          
          <div className="flex flex-col md:flex-row gap-8 items-center">
            {/* Circular Progress */}
            <div className="relative w-48 h-48 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-muted" />
                <circle 
                  cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" 
                  strokeDasharray={`${percent * 2.51} 251`}
                  className={`transition-all duration-1000 ease-out ${isOver ? 'text-destructive' : 'text-primary'}`} 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-display font-bold">{Math.round(percent)}%</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Used</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-4">
              {isOver && (
                <div className="flex items-center gap-2 text-destructive bg-destructive/10 p-3 rounded-xl font-medium text-sm">
                  <AlertCircle className="w-5 h-5" />
                  You have exceeded your monthly budget limit!
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-muted/50 border">
                  <p className="text-sm text-muted-foreground mb-1">Spent so far</p>
                  <p className="text-2xl font-bold font-display">{formatCurrency(spent)}</p>
                </div>
                <div className="p-4 rounded-2xl bg-muted/50 border">
                  <p className="text-sm text-muted-foreground mb-1">Total Limit</p>
                  <p className="text-2xl font-bold font-display">{formatCurrency(limit)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="glass-card p-6 rounded-3xl">
            <h3 className="text-lg font-bold mb-4">Overall Monthly Limit</h3>
            <div className="relative max-w-sm">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
              <input 
                type="number" 
                {...register("monthlyLimit")}
                className="w-full pl-8 pr-4 py-3 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-display text-lg"
              />
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl">
            <h3 className="text-lg font-bold mb-4">Category Limits</h3>
            <p className="text-sm text-muted-foreground mb-6">Set optional limits for specific categories. Leave at 0 for no limit.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat) => {
                // Find how much was spent in this category
                const catStat = stats?.categoryBreakdown.find(s => s.category === cat);
                const spent = catStat?.total || 0;
                
                return (
                  <div key={cat} className="flex items-center gap-4 p-4 bg-background border rounded-2xl">
                    <div className="flex-1">
                      <label className="font-semibold text-sm block mb-1">{cat}</label>
                      <span className="text-xs text-muted-foreground">Spent: {formatCurrency(spent)}</span>
                    </div>
                    <div className="relative w-32">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
                      <input 
                        type="number" 
                        {...register(`categoryLimits.${cat}` as any)}
                        className="w-full pl-7 pr-3 py-2 bg-muted border border-border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all text-sm"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button 
              type="submit" 
              disabled={!isDirty || upsertMutation.isPending}
              className="flex items-center gap-2 px-8 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
            >
              {upsertMutation.isPending ? "Saving..." : <><Save className="w-5 h-5" /> Save Budget</>}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
