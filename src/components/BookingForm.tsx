"use client";

import { useRef, useState, type FormEvent } from "react";

import {
  BOOKING_TYPES,
  COLORS,
  MAX_UPLOAD_BYTES,
  STYLES,
  type Booking,
} from "@/data/bookingSchema";
import { bookingText, type Lang } from "@/data/bookingText";

import { Choices, TextArea, TextInput } from "./BookingFields";
import MarkablePhoto from "./MarkablePhoto";
import PhotoInput from "./PhotoInput";
import { Button } from "./ui/button";

type Status = "editing" | "sending" | "tooLarge" | "error" | "sent";

const uploadSize = (formData: FormData) =>
  Array.from(formData.values()).reduce(
    (total, value) => total + (value instanceof File ? value.size : 0),
    0,
  );

const BookingForm = ({ initialLang }: { initialLang: Lang }) => {
  const [lang, setLang] = useState(initialLang);
  const [type, setType] = useState<Booking["type"]>();
  const [hasFlashPhoto, setHasFlashPhoto] = useState(false);
  const [budgetUnknown, setBudgetUnknown] = useState(false);
  const [status, setStatus] = useState<Status>("editing");
  const marked = useRef<Blob | null>(null);

  const text = bookingText[lang];
  const otherLang = lang === "fr" ? "en" : "fr";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.set("lang", lang);
    if (marked.current) formData.set("placementMarked", marked.current);

    if (uploadSize(formData) >= MAX_UPLOAD_BYTES) {
      setStatus("tooLarge");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        body: formData,
      });
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main lang={lang} className="mx-auto max-w-2xl px-4 py-8 lg:py-16">
      <header className="mb-10 space-y-4">
        <div className="flex items-start justify-between">
          <h1 className="font-shockerous text-primary text-7xl lg:text-9xl">
            RATBOI
          </h1>
          <Button
            variant="secondary"
            lang={otherLang}
            onClick={() => setLang(otherLang)}
          >
            {otherLang === "fr" ? "Français" : "English"}
          </Button>
        </div>
        {status !== "sent" && <p className="text-lg">{text.intro}</p>}
      </header>

      {status === "sent" ? (
        <p role="status" className="text-2xl font-semibold">
          {text.sent}
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-8">
          <Choices
            label={text.type}
            name="type"
            values={BOOKING_TYPES}
            labels={text.types}
            onChoose={(type) => {
              setType(type);
              setHasFlashPhoto(false);
            }}
            className="sm:grid-cols-3"
          />

          {type === "flash" && (
            <>
              <TextInput
                name="flashLink"
                type="url"
                label={text.flashLink}
                required={!hasFlashPhoto}
              />
              <PhotoInput
                name="flashPhoto"
                label={text.flashPhoto}
                text={text}
                onFiles={(files) => setHasFlashPhoto(files.length > 0)}
              />
            </>
          )}

          {(type === "custom" || type === "cover") && (
            <>
              <TextArea
                name="description"
                label={text.description}
                rows={5}
                required
              />
              {type === "cover" && (
                <PhotoInput
                  name="coverPhoto"
                  label={text.coverPhoto}
                  text={text}
                  required
                />
              )}
              <Choices
                label={text.style}
                name="style"
                values={STYLES}
                labels={text.styles}
                className="grid-cols-2 sm:grid-cols-3"
              />
              <Choices
                label={text.color}
                name="color"
                values={COLORS}
                labels={text.colors}
                className="grid-cols-2"
              />
              <PhotoInput
                name="reference"
                label={text.reference}
                text={text}
                multiple
                required
              />
            </>
          )}

          {type && (
            <>
              <TextInput name="placement" label={text.placement} required />
              <PhotoInput
                name="placementPhoto"
                label={text.placementPhoto}
                hint={text.optional}
                text={text}
                renderPhoto={(file) => (
                  <MarkablePhoto file={file} text={text} marked={marked} />
                )}
              />
              <TextInput name="size" label={text.size} hint={text.optional} />
              <div className="space-y-2">
                <TextInput
                  name="budget"
                  label={text.budget}
                  hint={text.optional}
                  inputMode="numeric"
                  disabled={budgetUnknown}
                />
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="budget"
                    value="unknown"
                    className="accent-primary size-5"
                    onChange={(event) => setBudgetUnknown(event.target.checked)}
                  />
                  {text.unknown}
                </label>
              </div>
              <TextArea
                name="availability"
                label={text.availability}
                hint={text.optional}
                rows={2}
              />
              <Choices
                label={text.firstTattoo}
                name="firstTattoo"
                values={["yes", "no"]}
                labels={text}
                className="grid-cols-2"
              />
              <TextInput
                name="firstName"
                label={text.firstName}
                autoComplete="given-name"
                required
              />
              <TextInput
                name="email"
                type="email"
                label={text.email}
                autoComplete="email"
                required
              />
              <TextInput
                name="instagram"
                label={text.instagram}
                hint={text.optional}
              />
              <div>
                <label className="flex items-center gap-2 text-lg font-semibold">
                  <input
                    type="checkbox"
                    name="adult"
                    required
                    className="accent-primary size-5"
                  />
                  {text.adult}
                </label>
                <p className="text-muted-foreground">{text.adultHelp}</p>
              </div>

              {(status === "error" || status === "tooLarge") && (
                <p role="alert" className="text-lg font-semibold text-red-400">
                  {text[status]}
                </p>
              )}
              <Button
                size="lg"
                className="w-full text-lg"
                disabled={status === "sending"}
              >
                {status === "sending" ? text.sending : text.submit}
              </Button>
            </>
          )}
        </form>
      )}
    </main>
  );
};

export default BookingForm;
