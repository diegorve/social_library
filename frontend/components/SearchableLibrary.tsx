"use client";

import { useState } from "react";
import LibraryGrid from "./LibraryGrid";
import PostViewer from "./PostViewer";
import TagManager from "./TagManager";
import type { Link } from "@/types/link";
import type { Tag } from "@/types/tag";

export default function SearchableLibrary({
  links,
  tags,
}: {
  links: Link[];
  tags: Tag[];
}) {
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedLink, setSelectedLink] = useState<Link | null>(null);
  const [managingTags, setManagingTags] = useState(false);

  // Etiquetas en uso: son las que sirven para filtrar
  const usedTags = Array.from(
    new Set(links.flatMap((link) => link.tags))
  ).sort();

  // Descarta filtros de etiquetas que se renombraron, se borraron o ya no se usan
  const activeTags = selectedTags.filter((tag) => usedTags.includes(tag));

  function toggleTag(tag: string) {
    setSelectedTags(
      activeTags.includes(tag)
        ? activeTags.filter((t) => t !== tag)
        : [...activeTags, tag]
    );
  }

  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(search.toLowerCase());

    const matchesTags = activeTags.every((tag) => link.tags.includes(tag));

    return matchesSearch && matchesTags;
  });

  return (
    <>
      <input
        type="text"
        placeholder="Buscar..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg p-3 mb-6"
      />

      <div className="flex justify-between mb-4">
        <p className="text-gray-500">{filteredLinks.length} resultados</p>
        <button
          onClick={() => setManagingTags(true)}
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Administrar etiquetas
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {usedTags.map((tag) => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            className={
              activeTags.includes(tag)
                ? "px-3 py-1 rounded-full bg-blue-600 text-white dark:bg-blue-500"
                : "px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            }
          >
            {tag}
          </button>
        ))}
      </div>

      {managingTags && (
        <TagManager tags={tags} onClose={() => setManagingTags(false)} />
      )}
      {selectedLink && (
        <PostViewer
          link={selectedLink}
          allTags={tags.map((tag) => tag.name)}
          onClose={() => setSelectedLink(null)}
        />
      )}
      <LibraryGrid links={filteredLinks} onSelect={setSelectedLink} />
    </>
  );
}