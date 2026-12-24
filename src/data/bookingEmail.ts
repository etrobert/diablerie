import { createTransport, type SendMailOptions } from "nodemailer";
import sharp from "sharp";

import type { Booking } from "./bookingSchema";
import type { SavedPhoto } from "./bookingStore";
import { bookingText, type Lang } from "./bookingText";

const RATBOI = "ratboi.tattoo@gmail.com";
const PHOTO_URL = "https://www.ladiablerietattoo.com/api/booking";

function smtpUrl() {
  const url = process.env.SMTP_URL;
  if (!url) throw new Error("SMTP_URL is not set");
  return url;
}

function summary(booking: Booking, lang: Lang) {
  const text = bookingText[lang];

  const project = booking.type === "flash" ? null : booking;

  const answers = [
    [text.type, text.types[booking.type]],
    [text.description, project?.description],
    [text.style, project && text.styles[project.style]],
    [text.color, project && text.colors[project.color]],
    [text.placement, booking.placement],
    [text.size, booking.size],
    [text.budget, booking.budget === "unknown" ? text.unknown : booking.budget],
    [text.availability, booking.availability],
    [text.firstTattoo, text[booking.firstTattoo]],
    [text.firstName, booking.firstName],
    [text.email, booking.email],
    [text.instagram, booking.instagram],
  ];

  return answers
    .filter(([, answer]) => answer)
    .map(([question, answer]) => `${question}\n${answer}`)
    .join("\n\n");
}

const send = (message: SendMailOptions) =>
  createTransport(smtpUrl()).sendMail({
    from: "La Diablerie <booking@ladiablerietattoo.com>",
    ...message,
  });

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

const thumbnail = async ({ file }: SavedPhoto) =>
  // Phone photos with minor defects still display fine.
  sharp(await file.arrayBuffer(), { failOn: "none" })
    // Phones store the rotation separately.
    .rotate()
    .resize({
      width: 800,
      height: 800,
      fit: "inside",
      withoutEnlargement: true,
    })
    // JPEG has no transparency.
    .flatten({ background: "white" })
    .jpeg()
    .toBuffer();

const photoHtml = ({ field, path }: SavedPhoto, index: number) => `
  <p>${bookingText.fr[field]}</p>
  <a href="${PHOTO_URL}/${path}"><img src="cid:photo-${index}" style="max-width: 100%"></a>`;

export const notifyRatboi = async (booking: Booking, photos: SavedPhoto[]) =>
  send({
    to: RATBOI,
    replyTo: booking.email,
    subject: [
      bookingText.fr.types[booking.type],
      booking.placement,
      booking.size,
      booking.firstName,
    ]
      .filter(Boolean)
      .join(" · "),
    html: `
      <div style="white-space: pre-line">${escapeHtml(summary(booking, "fr"))}</div>
      ${photos.map(photoHtml).join("")}`,
    attachments: await Promise.all(
      photos.map(async (photo, index) => ({
        cid: `photo-${index}`,
        filename: `${photo.field}.jpg`,
        content: await thumbnail(photo),
        contentDisposition: "inline" as const,
      })),
    ),
  });

// No photo links: a mistyped address would hand them to a stranger.
export const confirmToClient = (booking: Booking) =>
  send({
    to: booking.email,
    replyTo: RATBOI,
    subject: bookingText[booking.lang].emailSubject,
    text: `${bookingText[booking.lang].sent}\n\n${summary(booking, booking.lang)}`,
  });
