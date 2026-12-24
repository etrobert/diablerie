import { readFile } from "node:fs/promises";

import { PHOTO_EXTENSIONS } from "@/data/bookingSchema";
import { photoPath } from "@/data/bookingStore";

type Context = { params: { id: string; photo: string } };

const notFound = () => new Response(null, { status: 404 });

export async function GET(_request: Request, { params }: Context) {
  const { id, photo } = params;
  // Also keeps ".." and "/" out of the file path.
  if (!/^[0-9a-f]{32}$/.test(id) || !/^[a-zA-Z]+-\d+\.[a-z]+$/.test(photo))
    return notFound();

  const type = Object.keys(PHOTO_EXTENSIONS).find((type) =>
    photo.endsWith(`.${PHOTO_EXTENSIONS[type]}`),
  );
  if (!type) return notFound();

  try {
    return new Response(await readFile(photoPath(id, photo)), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return notFound();
    throw error;
  }
}
