import { redirect } from "next/navigation";
import { getAdminFromCookies } from "@/lib/auth";
import { getAllProducts } from "@/lib/store";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdminFromCookies();
  if (!admin) redirect("/admin/login");
  const products = await getAllProducts();
  // serialize dates away
  const plain = products.map(p => ({ ...p, createdAt: undefined, updatedAt: undefined }));
  return <AdminDashboard initial={plain as any} adminEmail={admin.email} />;
}
