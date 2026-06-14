import { fetchFeed } from "@/lib/backend-feeds";
export const dynamic = "force-dynamic";
export async function GET() {
  return fetchFeed("/sitemap-products-1.xml", "application/xml; charset=utf-8");
}
