import { useEffect, useState } from "react";

import type { Account } from "@/api/accounts";
import { deleteExpense, getExpenses, type Expense } from "@/api/expenses";
import { ExpenseTable } from "@/components/ExpenseTable";
import { Spinner } from "@/components/Spinner";

type Props = {
  account: Account;
  reloadCount: number;
  onDeleteError: (message: string | null) => void;
};

export function AccountExpenses({ account, reloadCount, onDeleteError }: Props) {
  const accountId = account.id;
  const [expenses, setExpenses] = useState<Expense[] | null>(null); // null = still loading
  const [error, setError] = useState<string | null>(null);
  const [deletedIds, setDeletedIds] = useState<number[]>([]); // hidden before the API answers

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
    onDeleteError(null);
    setDeletedIds((ids) => [...ids, id]);
    try {
      await deleteExpense(accountId, id);
    } catch (error) {
      setDeletedIds((ids) => ids.filter((deletedId) => deletedId !== id)); // show it again
      onDeleteError(
        `Could not delete "${vendor}" from ${account.name}: ${(error as Error).message}`,
      );
    }
  }

  const visibleExpenses = expenses?.filter(({ id }) => !deletedIds.includes(id));

  return (
    <>
      {error ? (
        <p role="alert">Could not load expenses: {error}</p>
      ) : (
        <>
          <ExpenseTable expenses={visibleExpenses ?? []} onDelete={handleDelete} />
          {!expenses && <Spinner label="Loading expenses..." />}
          {visibleExpenses?.length === 0 && <p>No expenses yet.</p>}
        </>
      )}
    </>
  );
}
