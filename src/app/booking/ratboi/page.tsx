import type { Metadata } from "next";
import { headers } from "next/headers";

import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Ratboi | La Diablerie",
  description: "Demande de tatouage avec Ratboi",
};

export default function BookingPage() {
  const french = headers().get("accept-language")?.startsWith("fr");

  return <BookingForm initialLang={french ? "fr" : "en"} />;
}
