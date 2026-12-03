import { forbidden, isExtensionRequest } from "@/lib/extension";
import { getCurrentUser } from "@/lib/session";

/**
 * 擴充元件的工具列視窗（extension/popup.html）顯示登入狀態：GET /api/extension/me
 * → { user: { name, email, image } | null }。只回傳顯示用的欄位，不含 user id
 */
export async function GET(request: Request) {
  if (!isExtensionRequest(request)) return forbidden(request);
  const user = await getCurrentUser();
  return Response.json(
    { user: user && { name: user.name, email: user.email, image: user.image } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
