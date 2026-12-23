import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getAdminFullData } from "@/lib/repository";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = await getAdminFullData();

  return <AdminDashboard adminEmail={session.email} initialData={data} />;
}
