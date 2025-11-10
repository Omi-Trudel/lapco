import { useState } from "react";
import { Plus } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { InvoiceUploadDialog } from "@/components/invoices/InvoiceUploadDialog";

export default function InvoiceManagement() {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  // MVP: Check if user is authorized (at@legal-operations.com)
  const isAuthorized = true; // TODO: Implement actual authorization check

  if (!isAuthorized) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 overflow-auto p-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center py-12">
                <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
                <p className="text-muted-foreground">
                  You don't have permission to access invoice management.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Page header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-semibold">Invoice Management</h1>
                <p className="text-muted-foreground mt-1">
                  Review and approve external counsel invoices
                </p>
              </div>
              <Button onClick={() => setUploadDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Upload Invoice
              </Button>
            </div>

            {/* Placeholder for invoice list */}
            <div className="border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">
                No invoices yet. Upload a CSV file to get started.
              </p>
            </div>
          </div>
        </main>
      </div>

      <InvoiceUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onSuccess={(invoiceId) => {
          console.log("Invoice uploaded:", invoiceId);
          // TODO: Refresh invoice list
        }}
      />
    </div>
  );
}
