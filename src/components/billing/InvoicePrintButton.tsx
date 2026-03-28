"use client";

import { Button } from "@/components/ui/button";

export function InvoicePrintButton() {
  return (
    <div className="flex justify-end gap-2 print:hidden mt-2">
      <Button
        type="button"
        onClick={() => window.print()}
        className="px-4 py-2 rounded-md bg-black text-white text-sm hover:bg-black/90"
      >
        Print Invoice
      </Button>
    </div>
  );
}
