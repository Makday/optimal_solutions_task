import { Suspense } from "react";

import { ExpensesPage } from "@/components/ExpensesPage";
import { Spinner } from "@/components/Spinner";

export default function Home() {
  return (
    <Suspense fallback={<Spinner label="Loading..." />}>
      <ExpensesPage />
    </Suspense>
  );
}
