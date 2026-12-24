import { z } from "zod";

export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;

// iOS converts HEIC photos to JPEG when the input does not accept HEIC.
export const PHOTO_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const BOOKING_TYPES = ["flash", "custom", "cover"] as const;

export const STYLES = [
  "fineLine",
  "blackwork",
  "oldSchool",
  "neoTraditional",
  "realism",
  "japanese",
  "ornamental",
  "lettering",
  "unknown",
] as const;

export const COLORS = ["black", "color"] as const;

const text = z.string().trim().min(1).max(5000);

const optionalText = z
  .string()
  .trim()
  .max(5000)
  .default("")
  .transform((value) => value || null);

const photos = z.array(
  z.instanceof(File).refine((file) => file.type in PHOTO_EXTENSIONS),
);

const common = {
  lang: z.enum(["fr", "en"]),
  placement: text,
  placementPhoto: photos.max(1),
  placementMarked: photos.max(1),
  // Empty rather than null: the database column is NOT NULL.
  size: z.string().trim().max(5000),
  budget: optionalText,
  availability: optionalText,
  firstTattoo: z.enum(["yes", "no"]),
  firstName: text,
  email: z.string().trim().email(),
  instagram: optionalText,
  adult: z.literal("on"),
};

const project = {
  description: text,
  style: z.enum(STYLES),
  color: z.enum(COLORS),
  reference: photos.min(1),
};

const bookingSchema = z
  .discriminatedUnion("type", [
    z.object({
      type: z.literal("flash"),
      ...common,
      flashLink: optionalText,
      flashPhoto: photos.max(1),
    }),
    z.object({ type: z.literal("custom"), ...common, ...project }),
    z.object({
      type: z.literal("cover"),
      ...common,
      ...project,
      coverPhoto: photos.length(1),
    }),
  ])
  .refine(
    (booking) =>
      booking.type !== "flash" ||
      booking.flashLink !== null ||
      booking.flashPhoto.length > 0,
  );

export type Booking = z.infer<typeof bookingSchema>;

const PHOTO_FIELDS = [
  "flashPhoto",
  "placementPhoto",
  "placementMarked",
  "reference",
  "coverPhoto",
];

export function parseBooking(formData: FormData) {
  // Browsers submit an empty file input as a zero-byte file.
  const files = PHOTO_FIELDS.map((field) => [
    field,
    formData
      .getAll(field)
      .filter((value) => !(value instanceof File && value.size === 0)),
  ]);

  return bookingSchema.safeParse({
    ...Object.fromEntries(formData),
    ...Object.fromEntries(files),
  });
}
