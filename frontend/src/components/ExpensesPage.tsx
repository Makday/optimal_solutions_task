"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useOptimistic, useState } from "react";

import { getAccounts, type Account } from "@/api/accounts";
import { AccountExpenses } from "@/components/AccountExpenses";
import { ExpenseForm } from "@/components/ExpenseForm";
import { Spinner } from "@/components/Spinner";

export function ExpensesPage() {
  const router = useRouter();
  const accountParam = useSearchParams().get("account");
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0); // changing it loads the expenses again
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    getAccounts()
      .then(setAccounts)
      .catch((error: Error) => setError(error.message));
  }, []);

  const account = accounts?.find(({ id }) => String(id) === accountParam);
  const [selectedId, setSelectedId] = useOptimistic(account?.id ?? "");

  function selectAccount(id: number) {
    startTransition(() => {
      setSelectedId(id);
      router.push(`/?account=${id}`);
    });
  }

  return (
    <main className="mx-auto w-full max-w-4xl space-y-4 p-6">
      <label className="flex items-center gap-2">
        Account
        <select
          className="border border-gray-400 p-2"
          value={selectedId}
          onChange={(event) => selectAccount(Number(event.target.value))}
        >
          <option value="" disabled>
            Select an account
          </option>
          {accounts?.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {!accounts && !error && <Spinner label="Loading accounts..." />}
      {error && <p role="alert">Could not load accounts: {error}</p>}
      {accounts && accountParam && !account && (
        <p role="alert">Account not found. Please select one from the list.</p>
      )}
      {account && (
        <>
          {/* The form has no key and the delete error lives here, so both survive an account switch. */}
          <ExpenseForm account={account} onCreated={() => setReloadCount((count) => count + 1)} />
          {deleteError && (
            <p role="alert" className="text-red-700">
              {deleteError}
            </p>
          )}
          <AccountExpenses
            key={account.id}
            account={account}
            reloadCount={reloadCount}
            onDeleteError={setDeleteError}
          />
        </>
      )}
    </main>
  );
}
