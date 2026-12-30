import type { Tag } from "@/types/tag";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createTag, deleteTag, renameTag } from "@/lib/api";

const inputClass =
  "flex-1 min-w-0 border rounded-lg px-3 py-1 dark:border-gray-700";

export default function TagManager({
  tags,
  onClose,
}: {
  tags: Tag[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ejecuta una acción de la API y, si sale bien, recarga los datos
  async function run(action: () => Promise<void>, onSuccess?: () => void) {
    setSaving(true);
    setError(null);

    try {
      await action();
      onSuccess?.();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(tag: Tag) {
    const ok = window.confirm(
      `¿Eliminar "${tag.name}"? También se quitará de las publicaciones que la usan.`
    );
    if (ok) run(() => deleteTag(tag.id));
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg p-4 w-full max-w-lg max-h-[90vh] overflow-y-auto dark:bg-gray-900"
      >
        <div className="flex justify-between mb-4">
          <h2 className="text-xl font-semibold">Etiquetas</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cerrar
          </button>
        </div>

        <form
          className="flex gap-2 mb-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => createTag(newName), () => setNewName(""));
          }}
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nueva etiqueta"
            aria-label="Nueva etiqueta"
            maxLength={40}
            className={inputClass}
          />
          <button
            disabled={saving || !newName.trim()}
            className="px-4 py-1 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-50"
          >
            Crear
          </button>
        </form>

        {error && (
          <p className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <ul className="flex flex-col gap-2">
          {tags.map((tag) => (
            <li key={tag.id}>
              {editingId === tag.id ? (
                <form
                  className="flex gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(() => renameTag(tag.id, editName), () => setEditingId(null));
                  }}
                >
                  <input
                    autoFocus
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Nombre de la etiqueta"
                    maxLength={40}
                    className={inputClass}
                  />
                  <button
                    disabled={saving || !editName.trim()}
                    className="text-green-700 dark:text-green-400 disabled:opacity-50"
                  >
                    Guardar
                  </button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    Cancelar
                  </button>
                </form>
              ) : (
                <div className="flex gap-3 py-1">
                  <span className="flex-1">{tag.name}</span>
                  <button
                    onClick={() => {
                      setEditingId(tag.id);
                      setEditName(tag.name);
                    }}
                    className="text-blue-600 dark:text-blue-400"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(tag)}
                    disabled={saving}
                    className="text-red-600 dark:text-red-400 disabled:opacity-50"
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}