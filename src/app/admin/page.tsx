import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "Espace admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <section className="bg-pierre-dark/40 py-10 md:py-14">
      <div className="container-site max-w-3xl">
        <AdminApp />
      </div>
    </section>
  );
}
