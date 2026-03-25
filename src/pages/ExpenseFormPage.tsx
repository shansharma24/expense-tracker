import { AppLayout } from "@/components/layout/AppLayout";
import { useCreateExpenseMutation, useUpdateExpenseMutation, useDeleteExpenseMutation, useExpenses } from "@/hooks/use-app-data";
import { useLocation, useRoute } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useEffect } from "react";
import { ArrowLeft, Trash2, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const expenseSchema = z.object({
  title: z.string().min(2, "Title is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  date: z.string(),
  paymentMethod: z.string(),
  notes: z.string().optional().nullable(),
});

type ExpenseForm = z.infer<typeof expenseSchema>;

const CATEGORIES = ["Food", "Transport", "Bills", "Shopping", "Education", "Entertainment", "Health", "Other"];
const PAYMENT_METHODS = ["Card", "Cash", "UPI"];

export default function ExpenseFormPage() {
  const [, setLocation] = useLocation();
  const [matchEdit, params] = useRoute("/expenses/edit/:id");
  const isEdit = matchEdit;
  const id = params?.id ? parseInt(params.id) : null;
  const { toast } = useToast();

  const { data: expenses } = useExpenses();
  const createMutation = useCreateExpenseMutation();
  const updateMutation = useUpdateExpenseMutation();
  const deleteMutation = useDeleteExpenseMutation();

  const expenseToEdit = isEdit ? expenses?.find(e => e.id === id) : null;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ExpenseForm>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      date: format(new Date(), 'yyyy-MM-dd'),
      category: "Food",
      paymentMethod: "Card"
    }
  });

  useEffect(() => {
    if (isEdit && expenseToEdit) {
      reset({
        title: expenseToEdit.title,
        amount: expenseToEdit.amount,
        category: expenseToEdit.category,
        date: expenseToEdit.date.split('T')[0], // handle ISO string
        paymentMethod: expenseToEdit.paymentMethod,
        notes: expenseToEdit.notes
      });
    }
  }, [isEdit, expenseToEdit, reset]);

  const onSubmit = (data: ExpenseForm) => {
    if (isEdit && id) {
      updateMutation.mutate({ id, data }, {
        onSuccess: () => {
          toast({ title: "Expense updated" });
          setLocation("/expenses");
        }
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => {
          toast({ title: "Expense added" });
          setLocation("/");
        }
      });
    }
  };

  const handleDelete = () => {
    if (id && confirm("Are you sure you want to delete this expense?")) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Expense deleted" });
          setLocation("/expenses");
        }
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6 pb-12">
        <button 
          onClick={() => setLocation(-1)}
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            {isEdit ? "Edit Transaction" : "New Transaction"}
          </h1>
          <p className="text-muted-foreground mt-1">Enter the details of your expense below.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">₹</span>
                <input 
                  type="number" step="0.01"
                  {...register("amount")}
                  className="w-full pl-10 pr-4 py-4 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all font-display text-3xl font-bold"
                  placeholder="0.00"
                />
              </div>
              {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">What was this for?</label>
              <input 
                type="text" 
                {...register("title")}
                className="w-full px-4 py-3 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                placeholder="e.g. Coffee, Groceries, Rent"
              />
              {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Category</label>
                <select 
                  {...register("category")}
                  className="w-full px-4 py-3 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Date</label>
                <input 
                  type="date" 
                  {...register("date")}
                  className="w-full px-4 py-3 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Payment Method</label>
              <div className="flex flex-wrap gap-3">
                {PAYMENT_METHODS.map(method => (
                  <label key={method} className="cursor-pointer">
                    <input type="radio" value={method} {...register("paymentMethod")} className="peer sr-only" />
                    <div className="px-6 py-3 rounded-xl border-2 border-border text-muted-foreground font-medium peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary transition-all hover:bg-muted">
                      {method}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Notes (Optional)</label>
              <textarea 
                {...register("notes")}
                rows={3}
                className="w-full px-4 py-3 bg-background border-2 border-border rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                placeholder="Add any extra details..."
              />
            </div>
          </div>

          <div className="pt-6 border-t flex flex-col-reverse md:flex-row justify-between gap-4">
            {isEdit ? (
              <button 
                type="button" 
                onClick={handleDelete}
                disabled={deleteMutation.isPending}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Trash2 className="w-5 h-5" /> Delete
              </button>
            ) : <div />}
            
            <button 
              type="submit" 
              disabled={isPending}
              className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              <Save className="w-5 h-5" /> {isPending ? "Saving..." : "Save Transaction"}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
