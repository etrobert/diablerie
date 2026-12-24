import { createTransport } from "nodemailer";

import type { Booking } from "./bookingSchema";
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

  const flash = booking.type === "flash" ? booking : null;
  const project = booking.type === "flash" ? null : booking;

  const answers = [
    [text.type, text.types[booking.type]],
    [text.flashLink, flash?.flashLink],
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

const send = (message: {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}) =>
  createTransport(smtpUrl()).sendMail({
    from: {
      name: "La Diablerie",
      address: decodeURIComponent(new URL(smtpUrl()).username),
    },
    ...message,
  });

export const notifyRatboi = (booking: Booking, photos: string[]) =>
  send({
    to: RATBOI,
    replyTo: booking.email,
    subject: [
      bookingText.fr.types[booking.type],
      booking.placement,
      booking.size,
      booking.firstName,
    ].join(" · "),
    text: [
      summary(booking, "fr"),
      ...photos.map((photo) => `${PHOTO_URL}/${photo}`),
    ].join("\n\n"),
  });

// No photo links: a mistyped address would hand them to a stranger.
export const confirmToClient = (booking: Booking) =>
  send({
    to: booking.email,
    replyTo: RATBOI,
    subject: bookingText[booking.lang].emailSubject,
    text: `${bookingText[booking.lang].sent}\n\n${summary(booking, booking.lang)}`,
  });
