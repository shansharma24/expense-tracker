import { formatCurrency } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { Link } from "wouter";
import { type Expense } from "@/store/local-store";
import { Utensils, Car, Zap, ShoppingBag, BookOpen, Film, HeartPulse, Package, CreditCard, Banknote, Smartphone } from "lucide-react";

const CATEGORY_MAP: Record<string, { icon: any, color: string, bg: string }> = {
  "Food": { icon: Utensils, color: "text-orange-500", bg: "bg-orange-500/10" },
  "Transport": { icon: Car, color: "text-blue-500", bg: "bg-blue-500/10" },
  "Bills": { icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
  "Shopping": { icon: ShoppingBag, color: "text-pink-500", bg: "bg-pink-500/10" },
  "Education": { icon: BookOpen, color: "text-indigo-500", bg: "bg-indigo-500/10" },
  "Entertainment": { icon: Film, color: "text-purple-500", bg: "bg-purple-500/10" },
  "Health": { icon: HeartPulse, color: "text-red-500", bg: "bg-red-500/10" },
  "Other": { icon: Package, color: "text-gray-500", bg: "bg-gray-500/10" },
};

const PAYMENT_ICONS: Record<string, any> = {
  "Cash": Banknote,
  "Card": CreditCard,
  "UPI": Smartphone
};

export function ExpenseCard({ expense }: { expense: Expense }) {
  const cat = CATEGORY_MAP[expense.category] || CATEGORY_MAP["Other"];
  const Icon = cat.icon;
  const PaymentIcon = PAYMENT_ICONS[expense.paymentMethod] || CreditCard;

  return (
    <Link href={`/expenses/edit/${expense.id}`}>
      <div className="group flex items-center justify-between p-4 rounded-2xl bg-card hover:bg-muted/50 border border-transparent hover:border-border cursor-pointer transition-all duration-300">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${cat.bg} group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-6 h-6 ${cat.color}`} />
          </div>
          <div>
            <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{expense.title}</h4>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span>{format(parseISO(expense.date), 'MMM d, yyyy')}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <PaymentIcon className="w-3 h-3" />
                {expense.paymentMethod}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display font-bold text-lg text-foreground tracking-tight">
            -{formatCurrency(expense.amount)}
          </p>
          <p className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full inline-block mt-1">
            {expense.category}
          </p>
        </div>
      </div>
    </Link>
  );
}
