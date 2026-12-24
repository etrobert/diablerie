import type { Metadata } from "next";

import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Ratboi | La Diablerie",
  description: "Demande de tatouage avec Ratboi",
};

export default function BookingPage() {
  return <BookingForm />;
}
