import { useEffect, useState } from "react";

import { deleteExpense, getExpenses, type Expense } from "@/api/expenses";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseTable } from "@/components/ExpenseTable";

import styles from "./AccountExpenses.module.css";

export function AccountExpenses({ accountId }: { accountId: number }) {
  const [expenses, setExpenses] = useState<Expense[] | null>(null); // null = still loading
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0); // changing it loads the list again
  const [deletedIds, setDeletedIds] = useState<number[]>([]); // hidden before the API answers
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getExpenses(accountId, controller.signal)
      .then((expenses) => {
        setExpenses(expenses);
        setError(null);
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort(); // the account changed: cancel the old request
  }, [accountId, reloadCount]);

  async function handleDelete({ id, vendor }: Expense) {
    setDeleteError(null);
    setDeletedIds((ids) => [...ids, id]);
    try {
      await deleteExpense(accountId, id);
    } catch (error) {
      setDeletedIds((ids) => ids.filter((deletedId) => deletedId !== id)); // show it again
      setDeleteError(`Could not delete "${vendor}": ${(error as Error).message}`);
    }
  }

  const visibleExpenses = expenses?.filter(({ id }) => !deletedIds.includes(id));

  return (
    <>
      <ExpenseForm accountId={accountId} onCreated={() => setReloadCount((count) => count + 1)} />
      {error ? (
        <p role="alert">Could not load expenses: {error}</p>
      ) : (
        <>
          {deleteError && (
            <p role="alert" className="text-red-700">
              {deleteError}
            </p>
          )}
          <ExpenseTable expenses={visibleExpenses ?? []} onDelete={handleDelete} />
          {!expenses && <p className={styles.loading}>Loading expenses...</p>}
          {visibleExpenses?.length === 0 && <p>No expenses yet.</p>}
        </>
      )}
    </>
  );
}
