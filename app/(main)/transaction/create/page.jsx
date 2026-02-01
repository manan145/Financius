import { getUserAccounts } from "@/actions/dashboard";
import { defaultCategories } from "@/data/categories";
import { AddTransactionForm } from "../_components/transaction-form";
import { TransactionHeader } from "../_components/transaction-header";
import { getTransaction } from "@/actions/transaction";

export const dynamic = "force-dynamic";

export default async function AddTransactionPage({ searchParams }) {
  const accounts = await getUserAccounts();
  const resolvedSearchParams = await searchParams;
  const editId = resolvedSearchParams?.edit ?? null;

  let initialData = null;
  if (editId) {
    const transaction = await getTransaction(editId);
    initialData = transaction;
  }

  return (
    <div className="max-w-3xl mx-auto px-5">
      <TransactionHeader editId={editId} />
      <AddTransactionForm
        accounts={accounts}
        categories={defaultCategories}
        editId={editId}
        editMode={!!editId}
        initialData={initialData}
      />
    </div>
  );
}
