import { useLocalStore, type Expense } from "@/store/local-store";
import { useMemo, useState, useCallback } from "react";

// Drop-in replacements that match the same interface as the old React Query hooks

export function useExpenses(params?: { search?: string; category?: string }) {
  const { expenses } = useLocalStore();
  const data = useMemo(() => {
    let list = [...expenses].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(e => e.title.toLowerCase().includes(q));
    }
    if (params?.category) {
      list = list.filter(e => e.category === params.category);
    }
    return list;
  }, [expenses, params?.search, params?.category]);
  return { data, isLoading: false };
}

export function useStats() {
  const { getStats } = useLocalStore();
  const data = useMemo(() => getStats(), [getStats]);
  return { data, isLoading: false };
}

export function useInsights() {
  const { getInsights } = useLocalStore();
  const data = useMemo(() => getInsights(), [getInsights]);
  return { data, isLoading: false };
}

export function useBudget() {
  const { budget } = useLocalStore();
  return { data: budget, isLoading: false };
}

// Mutation hooks — same interface as the old react-query mutations

export function useCreateExpenseMutation() {
  const { addExpense } = useLocalStore();
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    (args: { data: Omit<Expense, "id" | "createdAt"> }, opts?: { onSuccess?: (result: Expense) => void }) => {
      setIsPending(true);
      const result = addExpense(args.data);
      setIsPending(false);
      opts?.onSuccess?.(result);
    },
    [addExpense]
  );

  return { mutate, isPending };
}

export function useUpdateExpenseMutation() {
  const { updateExpense } = useLocalStore();
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    (args: { id: number; data: Omit<Expense, "id" | "createdAt"> }, opts?: { onSuccess?: () => void }) => {
      setIsPending(true);
      updateExpense(args.id, args.data);
      setIsPending(false);
      opts?.onSuccess?.();
    },
    [updateExpense]
  );

  return { mutate, isPending };
}

export function useDeleteExpenseMutation() {
  const { deleteExpense } = useLocalStore();
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    (args: { id: number }, opts?: { onSuccess?: () => void }) => {
      setIsPending(true);
      deleteExpense(args.id);
      setIsPending(false);
      opts?.onSuccess?.();
    },
    [deleteExpense]
  );

  return { mutate, isPending };
}

export function useUpsertBudgetMutation() {
  const { saveBudget } = useLocalStore();
  const [isPending, setIsPending] = useState(false);

  const mutate = useCallback(
    (args: { data: { monthlyLimit: number; categoryLimits?: Record<string, number> } }, opts?: { onSuccess?: () => void; onError?: () => void }) => {
      try {
        setIsPending(true);
        saveBudget({ monthlyLimit: args.data.monthlyLimit, categoryLimits: args.data.categoryLimits || {} });
        setIsPending(false);
        opts?.onSuccess?.();
      } catch {
        setIsPending(false);
        opts?.onError?.();
      }
    },
    [saveBudget]
  );

  return { mutate, isPending };
}
