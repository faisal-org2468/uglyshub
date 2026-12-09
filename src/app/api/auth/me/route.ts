import { getAdminFromCookies } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET() {
  const admin = await getAdminFromCookies();
  if (!admin) return Response.json({ admin: null }, { status: 401 });
  return Response.json({ admin });
}
