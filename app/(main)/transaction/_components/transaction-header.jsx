"use client";

import { useSearchParams } from "next/navigation";

export function TransactionHeader({ editId }) {
  const searchParams = useSearchParams();
  const editParam = searchParams.get("edit");
  const isEditMode = !!(editId ?? editParam);

  return (
    <div className="flex justify-center md:justify-normal mb-8">
      <h1 className="text-5xl gradient-title ">
        {isEditMode ? "Edit Transaction" : "Add Transaction"}
      </h1>
    </div>
  );
}
