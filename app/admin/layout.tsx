import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminTopBar } from "@/components/admin/admin-top-bar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex-shrink-0 flex flex-col h-screen sticky top-0">
        {/* Logo Section */}
        <div className="border-b border-border flex justify-center p-4">
          <Link href="/" className="block w-full">
            <img
              src="/assets/logo-black.png"
              alt="Visit Banyuwangi"
              className="h-14 w-full object-cover"
            />
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto">
          <AdminNav />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col h-screen">
        {/* Top Header Bar - Sticky */}
        <AdminTopBar />

        {/* Page Content - Scrollable */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
