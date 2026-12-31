import { useEffect, useState } from "react";

import { getExpenses, type Expense } from "@/api/expenses";
import { ExpenseTable } from "@/components/ExpenseTable";

import styles from "./AccountExpenses.module.css";

export function AccountExpenses({ accountId }: { accountId: number }) {
  const [expenses, setExpenses] = useState<Expense[] | null>(null); // null = still loading
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getExpenses(accountId, controller.signal)
      .then(setExpenses)
      .catch((error: Error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort(); // the account changed: cancel the old request
  }, [accountId]);

  if (error) return <p role="alert">Could not load expenses: {error}</p>;
  return (
    <>
      <ExpenseTable expenses={expenses ?? []} />
      {!expenses && <p className={styles.loading}>Loading expenses...</p>}
      {expenses?.length === 0 && <p>No expenses yet.</p>}
    </>
  );
}
