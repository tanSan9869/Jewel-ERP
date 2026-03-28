/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Trash2, Edit } from "lucide-react";
import { deleteCustomer } from "@/app/actions/customers";
import { toast } from "sonner";
import { Customer } from "@prisma/client";
import { CustomerFormDialog } from "./CustomerFormDialog";
import { Button } from "@/components/ui/button";

export function CustomerTable({ items }: { items: Customer[] }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleDelete(id: string) {
    if (confirm("Are you sure you want to delete this customer?")) {
      const result = await deleteCustomer(id);
      if (result.success) {
        toast.success("Customer deleted.");
      } else {
        toast.error(result.error || "Failed to delete.");
      }
    }
  }

  return (
    <div className="space-y-4 pt-6 mt-4">
      <div className="flex items-center space-x-2">
        <Search className="text-muted-foreground w-4 h-4 ml-1" />
        <Input
          placeholder="Search by name or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm ml-2 outline-none focus-visible:ring-0"
        />
      </div>

      <div className="rounded-md border p-1 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Gov ID</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  No customers found. Add one above!
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/50 cursor-default">
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.phone}</TableCell>
                  <TableCell>{item.address || "-"}</TableCell>
                  <TableCell>{item.governmentId || "-"}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <CustomerFormDialog
                      initialData={item}
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 mr-1"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(item.id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
