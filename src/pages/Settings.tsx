import { AppLayout } from "@/components/layout/AppLayout";
import { useTheme } from "@/hooks/use-theme";
import { useLocalStore } from "@/store/local-store";
import { Moon, Sun, Download, Trash2, Shield, Bell } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const { expenses, clearAll } = useLocalStore();

  const handleExport = () => {
    if (expenses.length === 0) {
      toast({ title: "No data to export", variant: "destructive" });
      return;
    }

    const headers = ["ID", "Title", "Amount", "Category", "Date", "Payment Method", "Notes", "Created At"];
    const rows = expenses.map(e => [
      e.id,
      `"${e.title.replace(/"/g, '""')}"`,
      e.amount,
      e.category,
      e.date,
      e.paymentMethod,
      `"${(e.notes || "").replace(/"/g, '""')}"`,
      e.createdAt
    ].join(","));

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export complete!", description: `${expenses.length} transactions downloaded.` });
  };

  const handleClearData = () => {
    if (confirm("WARNING: This will permanently delete all your expenses and reset your budget. Are you sure?")) {
      clearAll();
      toast({ title: "Data cleared", description: "All expenses and settings have been reset.", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 pb-12 max-w-3xl">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account preferences and data.</p>
        </div>

        <div className="space-y-6">
          {/* Appearance */}
          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-bold">Appearance</h3>
              <p className="text-sm text-muted-foreground">Customize how the app looks.</p>
            </div>
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-semibold">Dark Mode</p>
                  <p className="text-sm text-muted-foreground">Beautiful dark theme for low light</p>
                </div>
              </div>
              <button
                onClick={toggleTheme}
                className="w-12 h-6 bg-muted rounded-full relative transition-colors"
                style={{ backgroundColor: theme === 'dark' ? 'hsl(var(--primary))' : '' }}
              >
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${theme === 'dark' ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-bold">Preferences</h3>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Notifications</p>
                    <p className="text-sm text-muted-foreground">Get alerts when nearing budget limits</p>
                  </div>
                </div>
                <button className="w-12 h-6 bg-primary rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-6 shadow-sm" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 text-green-500 rounded-lg">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold">AI Insights</p>
                    <p className="text-sm text-muted-foreground">Allow AI to analyze spending patterns</p>
                  </div>
                </div>
                <button className="w-12 h-6 bg-primary rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-6 shadow-sm" />
                </button>
              </div>
            </div>
          </div>

          {/* Storage Info */}
          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-bold">Storage</h3>
              <p className="text-sm text-muted-foreground">All data is saved locally in your browser.</p>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-2xl">
                <span className="text-sm font-medium">Total Transactions</span>
                <span className="text-sm font-bold text-primary">{expenses.length} records</span>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="glass-card rounded-3xl overflow-hidden border-red-500/20">
            <div className="p-6 border-b border-red-500/10">
              <h3 className="text-lg font-bold text-red-500">Data Management</h3>
            </div>
            <div className="p-6 space-y-4">
              <button
                onClick={handleExport}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-border hover:border-primary hover:bg-primary/5 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Download className="w-5 h-5 text-muted-foreground group-hover:text-primary" />
                  <div className="text-left">
                    <p className="font-semibold">Export Data</p>
                    <p className="text-sm text-muted-foreground">Download all your transactions as CSV</p>
                  </div>
                </div>
              </button>

              <button
                onClick={handleClearData}
                className="w-full flex items-center justify-between p-4 rounded-xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-red-500" />
                  <div className="text-left">
                    <p className="font-semibold text-red-500">Clear All Data</p>
                    <p className="text-sm text-red-500/70">Permanently delete all expenses and settings</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
