import type { ComponentProps } from "react";

import { PHOTO_EXTENSIONS } from "@/data/bookingSchema";
import { cn } from "@/lib/utils";

const inputClass =
  "w-full rounded-md border border-muted-foreground bg-secondary px-3 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";

type LabelProps = { label: string; hint?: string };

const LabelText = ({ label, hint }: LabelProps) => (
  <span className="block text-lg font-semibold">
    {label}
    {hint && (
      <span className="text-muted-foreground text-base font-normal">
        {" "}
        ({hint})
      </span>
    )}
  </span>
);

export const TextInput = ({
  label,
  hint,
  ...props
}: LabelProps & ComponentProps<"input">) => (
  <label className="block space-y-2">
    <LabelText label={label} hint={hint} />
    <input className={inputClass} {...props} />
  </label>
);

export const TextArea = ({
  label,
  hint,
  ...props
}: LabelProps & ComponentProps<"textarea">) => (
  <label className="block space-y-2">
    <LabelText label={label} hint={hint} />
    <textarea className={inputClass} {...props} />
  </label>
);

export const PhotoInput = (props: ComponentProps<typeof TextInput>) => (
  <TextInput
    type="file"
    accept={Object.keys(PHOTO_EXTENSIONS).join()}
    {...props}
  />
);

type ChoicesProps<Value extends string> = {
  label: string;
  name: string;
  values: readonly Value[];
  labels: Record<Value, string>;
  onChoose?: (value: Value) => void;
  className: string;
};

export const Choices = <Value extends string>({
  label,
  name,
  values,
  labels,
  onChoose,
  className,
}: ChoicesProps<Value>) => (
  <fieldset className="space-y-2">
    <legend className="text-lg font-semibold">{label}</legend>
    <div className={cn("grid gap-2", className)}>
      {values.map((value) => (
        <label
          key={value}
          className="border-muted-foreground bg-secondary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-primary relative grid min-h-12 cursor-pointer place-items-center rounded-md border px-3 py-2.5 text-center font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
        >
          {/* Invisible rather than hidden, so the browser can point at it when it is missing. */}
          <input
            type="radio"
            name={name}
            value={value}
            required
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={() => onChoose?.(value)}
          />
          {labels[value]}
        </label>
      ))}
    </div>
  </fieldset>
);
