import { getAllProducts } from "@/lib/store";
import Storefront from "@/components/Storefront";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getAllProducts();
  const plain = products.map(p => ({ ...p, createdAt: undefined, updatedAt: undefined }));
  return <Storefront initialProducts={plain as any} />;
}
