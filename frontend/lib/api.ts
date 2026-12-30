const API_URL = "http://localhost:8000";

async function request(path: string, method: string, body?: unknown) {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el backend");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    // FastAPI envía el motivo en "detail"; si es un texto, lo mostramos
    throw new Error(
      typeof data?.detail === "string" ? data.detail : "No se pudo guardar el cambio"
    );
  }
}

export function updateLinkTags(linkId: number, tags: string[]) {
  return request(`/links/${linkId}`, "PATCH", { tags });
}

export function createTag(name: string) {
  return request("/tags", "POST", { name });
}

export function renameTag(tagId: number, name: string) {
  return request(`/tags/${tagId}`, "PATCH", { name });
}

export function deleteTag(tagId: number) {
  return request(`/tags/${tagId}`, "DELETE");
}