"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useOptimistic, useState } from "react";

import { getAccounts, type Account } from "@/api/accounts";
import { AccountExpenses } from "@/components/AccountExpenses";

export function ExpensesPage() {
  const router = useRouter();
  const accountParam = useSearchParams().get("account");
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      {error && <p role="alert">Could not load accounts: {error}</p>}
      {accounts && accountParam && !account && (
        <p role="alert">Account not found. Please select one from the list.</p>
      )}
      {account && <AccountExpenses key={account.id} accountId={account.id} />}
    </main>
  );
}
