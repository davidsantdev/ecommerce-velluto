// Peças por handle, para a página de favoritos (que fica guardada no aparelho da cliente).
import { produtosPorHandle } from "@/lib/catalogo";

export async function GET(request: Request) {
  const handles = (new URL(request.url).searchParams.get("handles") ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter((h) => /^[a-z0-9-]{1,120}$/.test(h))
    .slice(0, 60);
  if (handles.length === 0) return Response.json([]);
  return Response.json(await produtosPorHandle(handles));
}
