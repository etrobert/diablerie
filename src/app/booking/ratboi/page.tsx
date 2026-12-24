import type { Metadata } from "next";
import { headers } from "next/headers";

import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Ratboi | La Diablerie",
  description: "Demande de tatouage avec Ratboi",
};

export default function BookingPage() {
  const english = headers().get("accept-language")?.startsWith("en");

  return <BookingForm initialLang={english ? "en" : "fr"} />;
}
