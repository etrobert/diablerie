import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

import {
  PHOTO_EXTENSIONS,
  type Booking,
  type PhotoField,
} from "./bookingSchema";

function stateDirectory() {
  const directory = process.env.STATE_DIRECTORY;
  if (!directory) throw new Error("STATE_DIRECTORY is not set");
  return directory;
}

export const photoPath = (id: string, photo: string) =>
  path.join(stateDirectory(), "photos", id, photo);

export type SavedPhoto = { field: PhotoField; path: string; file: File };

async function savePhotos(id: string, booking: Booking) {
  await mkdir(photoPath(id, ""), { recursive: true });

  const saved: SavedPhoto[] = [];
  for (const [field, files] of Object.entries(booking)) {
    if (!Array.isArray(files)) continue;
    for (const [index, file] of files.entries()) {
      const name = `${field}-${index + 1}.${PHOTO_EXTENSIONS[file.type]}`;
      await writeFile(
        photoPath(id, name),
        Buffer.from(await file.arrayBuffer()),
      );
      saved.push({ field: field as PhotoField, path: `${id}/${name}`, file });
    }
  }
  return saved;
}

function saveRow(id: string, booking: Booking) {
  const project = booking.type === "flash" ? null : booking;

  const db = new DatabaseSync(path.join(stateDirectory(), "bookings.db"));
  try {
    db.exec(/* sql */ `
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        lang TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT,
        style TEXT,
        color TEXT,
        placement TEXT NOT NULL,
        size TEXT NOT NULL,
        budget TEXT,
        availability TEXT,
        first_tattoo TEXT NOT NULL,
        first_name TEXT NOT NULL,
        email TEXT NOT NULL,
        instagram TEXT
      ) STRICT
    `);
    db.prepare(
      /* sql */ `
      INSERT INTO bookings (
        id, lang, type, description, style, color, placement, size,
        budget, availability, first_tattoo, first_name, email, instagram
      ) VALUES (
        :id, :lang, :type, :description, :style, :color, :placement,
        :size, :budget, :availability, :firstTattoo, :firstName, :email,
        :instagram
      )
    `,
    ).run({
      id,
      lang: booking.lang,
      type: booking.type,
      description: project?.description ?? null,
      style: project?.style ?? null,
      color: project?.color ?? null,
      placement: booking.placement,
      size: booking.size,
      budget: booking.budget,
      availability: booking.availability,
      firstTattoo: booking.firstTattoo,
      firstName: booking.firstName,
      email: booking.email,
      instagram: booking.instagram,
    });
  } finally {
    db.close();
  }
}

export async function saveBooking(booking: Booking) {
  // Photo links rely on this being unguessable.
  const id = randomBytes(16).toString("hex");
  const photos = await savePhotos(id, booking);
  saveRow(id, booking);
  return photos;
}
