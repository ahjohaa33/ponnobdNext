import { fetchFeed } from "@/lib/backend-feeds";
export const dynamic = "force-dynamic";
export async function GET() {
  return fetchFeed("/meta/catalog.csv", "text/csv; charset=utf-8");
}
