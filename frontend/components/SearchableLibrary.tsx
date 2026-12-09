"use client";

import { useState } from "react";
import LibraryGrid from "./LibraryGrid";
import PostViewer from "./PostViewer";
import type { Link } from "@/types/link";


export default function SearchableLibrary({
  links,
}: {
  links: Link[];
}) {
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedLink, setSelectedLink] = useState<Link | null>(null);

  const allTags = Array.from(
    new Set(links.flatMap((link) => link.tags))
  ).sort();

  function toggleTag(tag: string) {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag]
    );
  }
  
  const filteredLinks = links.filter((link) => {
    const matchesSearch =
      link.title.toLowerCase().includes(search.toLowerCase())

    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.every((tag) => link.tags.includes(tag));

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
        <p className="mb-4 text-gray-500"
>           {filteredLinks.length} resultados
        </p>
        
        <div className="flex flex-wrap gap-2 mb-6">
            {allTags.map((tag) => (
                <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={
                        selectedTags.includes(tag)
                        ? "px-3 py-1 rounded-full bg-blue-600 text-white dark:bg-blue-500"
                        : "px-3 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                    }
                >
                    {tag}
                </button>
            ))}
        </div>
        
        {selectedLink && <PostViewer link={selectedLink} onClose={() => setSelectedLink(null)} />}
        <LibraryGrid links={filteredLinks} onSelect={setSelectedLink} />
    </>
  );
}