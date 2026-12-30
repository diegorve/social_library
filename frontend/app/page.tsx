import { Suspense } from "react";
import SearchableLibrary from "@/components/SearchableLibrary";
import type { Link } from "@/types/link";
import type { Tag } from "@/types/tag";

async function getLinks(): Promise<Link[]> {
  const response = await fetch("http://127.0.0.1:8000/links");

  if (!response.ok) {
    throw new Error("Error cargando enlaces");
  }

  return response.json();
}

async function getTags(): Promise<Tag[]> {
  const response = await fetch("http://127.0.0.1:8000/tags");

  if (!response.ok) {
    throw new Error("Error cargando etiquetas");
  }

  return response.json();
}

async function Library() {
  const [links, tags] = await Promise.all([getLinks(), getTags()]);

  return <SearchableLibrary links={links} tags={tags} />;
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold mb-6">
        Mi Biblioteca
      </h1>

      <Suspense fallback={<p>Cargando...</p>}>
        <Library />
      </Suspense>
    </main>
  );
}