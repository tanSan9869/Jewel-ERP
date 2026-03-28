/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { createCustomer, updateCustomer } from "@/app/actions/customers";
import { toast } from "sonner";

type Props = {
  initialData?: any;
  trigger?: React.ReactElement;
};

export function CustomerFormDialog({ initialData, trigger }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isEditing = !!initialData;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [governmentId, setGovernmentId] = useState("");

  // Populate fields when editing
  useEffect(() => {
    if (open && isEditing) {
      setName(initialData.name || "");
      setPhone(initialData.phone || "");
      setAddress(initialData.address || "");
      setGovernmentId(initialData.governmentId || "");
    } else if (open) {
      // reset for new
      setName("");
      setPhone("");
      setAddress("");
      setGovernmentId("");
    }
  }, [open, initialData, isEditing]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    let result;
    if (isEditing) {
      result = await updateCustomer(initialData.id, formData);
    } else {
      result = await createCustomer(formData);
    }

    if (result.success) {
      toast.success(isEditing ? "Customer updated" : "Customer added");
      setOpen(false);
    } else {
      toast.error(result.error || "Failed");
    }
    setLoading(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? trigger : (
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Add Customer
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Customer" : "Add New Customer"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Modify the customer details." : "Enter the new customer's information."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" value={phone} onChange={e => setPhone(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="governmentId">Government ID</Label>
            <Input id="governmentId" name="governmentId" value={governmentId} onChange={e => setGovernmentId(e.target.value)} />
          </div>
          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : (isEditing ? "Update" : "Save")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
