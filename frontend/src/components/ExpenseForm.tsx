import { useState, type SubmitEvent } from "react";

import type { Account } from "@/api/accounts";
import { ApiError } from "@/api/client";
import { createExpense } from "@/api/expenses";

const FIELDS = [
  { name: "date", label: "Date", type: "date" },
  { name: "vendor", label: "Vendor", maxLength: 255 },
  { name: "amount", label: "Amount (USD)", inputMode: "decimal" },
  { name: "note", label: "Note (optional)" },
] as const;

type Values = Record<(typeof FIELDS)[number]["name"], string>;
type Errors = Record<string, string>;

function validateAmount(amount: string): string | null {
  if (!amount) return "Enter an amount";
  if (!/^-?\d+(\.\d+)?$/.test(amount)) return "Enter a number like 12.50";
  if (Number(amount) <= 0) return "Amount must be greater than 0";
  if (/\.\d{3,}$/.test(amount)) return "Use at most 2 decimal places";
  return null;
}

function validate({ date, vendor, amount }: Values): Errors {
  const errors: Errors = {};
  if (!date) errors.date = "Enter a date";
  if (!vendor) errors.vendor = "Enter a vendor";
  const amountError = validateAmount(amount);
  if (amountError) errors.amount = amountError;
  return errors;
}

type Props = { account: Account; onCreated: () => void };

export function ExpenseForm({ account, onCreated }: Props) {
  const [errors, setErrors] = useState<Errors>({}); // by field name
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (name: string) => String(data.get(name)).trim();
    const values = {
      date: read("date"),
      vendor: read("vendor"),
      amount: read("amount"),
      note: read("note"),
    };

    const invalid = validate(values);
    setErrors(invalid);
    setFormError(null);
    if (Object.keys(invalid).length > 0) return;

    setSaving(true);
    try {
      await createExpense(account.id, { ...values, note: values.note || null });
      form.reset(); // only after success, so a failed request keeps the input
      onCreated();
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? error.fieldErrors : {};
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setFormError(`Could not add the expense to ${account.name}: ${(error as Error).message}`);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-4">
        {FIELDS.map(({ name, label, ...input }) => (
          <div key={name}>
            <label htmlFor={name}>{label}</label>
            <input
              id={name}
              name={name}
              {...input}
              readOnly={saving} // the form is cleared after saving, so do not accept new input
              className="w-full border border-gray-400 p-2"
              aria-invalid={name in errors}
              aria-describedby={`${name}-error`}
            />
            <p id={`${name}-error`} className="text-sm text-red-700">
              {errors[name]}
            </p>
          </div>
        ))}
      </div>
      {formError && (
        <p role="alert" className="text-red-700">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="border border-gray-400 px-4 py-2 disabled:opacity-50"
      >
        {saving ? "Adding..." : "Add expense"}
      </button>
    </form>
  );
}
