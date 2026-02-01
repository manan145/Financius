import { Suspense } from "react";
import { getAccountWithTransactions } from "@/actions/account";
import { BarLoader } from "@/components/ui/bar-loader";
import { TransactionTable } from "../_components/transaction-table";
import { notFound } from "next/navigation";
import { AccountChart } from "../_components/account-chart";

export default async function AccountPage({ params }) {
  const { id } = await params;
  const accountData = await getAccountWithTransactions(id);

  if (!accountData) {
    notFound();
  }

  const { transactions, ...account } = accountData;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <div className="mx-auto max-w-6xl space-y-8 px-5 pb-10 pt-8">
        <div className="rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm px-6 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                Account overview
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight gradient-title capitalize">
                {account.name}
              </h1>
              <p className="text-sm font-medium text-muted-foreground">
                {account.type.charAt(0) + account.type.slice(1).toLowerCase()}{" "}
                Account
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-left lg:items-end lg:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Current balance
              </p>
              <div className="text-2xl sm:text-3xl font-bold text-slate-900">
                ${parseFloat(account.balance).toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">
                {account._count.transactions} Transactions
              </p>
            </div>
          </div>
        </div>

        {/* Chart Section */}
        <Suspense
          fallback={
            <BarLoader className="mt-4" width={"100%"} color="#9333ea" />
          }
        >
          <AccountChart transactions={transactions} />
        </Suspense>

        {/* Transactions Table */}
        <Suspense
          fallback={
            <BarLoader className="mt-4" width={"100%"} color="#9333ea" />
          }
        >
          <TransactionTable transactions={transactions} />
        </Suspense>
      </div>
    </div>
  );
}
