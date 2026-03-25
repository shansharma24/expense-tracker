import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocalStoreProvider } from "@/store/local-store";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import ExpenseList from "@/pages/ExpenseList";
import ExpenseFormPage from "@/pages/ExpenseFormPage";
import Analytics from "@/pages/Analytics";
import Budget from "@/pages/Budget";
import Settings from "@/pages/Settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/expenses" component={ExpenseList} />
      <Route path="/expenses/add" component={ExpenseFormPage} />
      <Route path="/expenses/edit/:id" component={ExpenseFormPage} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/budget" component={Budget} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <LocalStoreProvider>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </LocalStoreProvider>
  );
}

export default App;
