import { relayWikimedia } from "@/lib/wikimedia-relay";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  return relayWikimedia(path, "upload");
}
