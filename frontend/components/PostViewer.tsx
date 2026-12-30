import type { Link } from "@/types/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateLinkTags } from "@/lib/api";

export default function PostViewer({
  link,
  allTags,
  onClose,
}: {
  link: Link;
  allTags: string[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [selectedTags, setSelectedTags] = useState<string[]>(link.tags);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag],
    );
  }

  async function handleSave() {
    setSaving(true);
    setError(null);

    try {
      await updateLinkTags(link.id, selectedTags);
      router.refresh(); // vuelve a pedir los datos al backend
      onClose();
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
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
        className="bg-white rounded-lg p-4 w-full max-w-lg max-h-[95vh] overflow-y-auto dark:bg-gray-900"
      >
        <div className="flex justify-end mb-2">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cerrar
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={
                selectedTags.includes(tag)
                  ? "px-3 py-1 text-sm rounded-full bg-blue-600 text-white dark:bg-blue-500"
                  : "px-3 py-1 text-sm rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
              }
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar etiquetas"}
          </button>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>

        <iframe
          src={link.url + "embed/"}
          className="w-full h-[60vh]"
          title={link.title}
        />
      </div>
    </div>
  );
}