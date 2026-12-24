import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";

import { PHOTO_EXTENSIONS } from "@/data/bookingSchema";
import type { BookingText } from "@/data/bookingText";

import { LabelText } from "./BookingFields";

const Thumbnail = ({ file }: { file: File }) => {
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="bg-secondary relative size-28 overflow-hidden rounded-md">
      {url && <Image src={url} alt={file.name} fill className="object-cover" />}
    </div>
  );
};

type Props = {
  name: string;
  label: string;
  hint?: string;
  text: BookingText;
  multiple?: boolean;
  required?: boolean;
  onFiles?: (files: File[]) => void;
  renderPhoto?: (file: File) => ReactNode;
};

const PhotoInput = ({
  label,
  hint,
  text,
  onFiles,
  renderPhoto = (file) => <Thumbnail file={file} />,
  ...props
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);

  const update = (files: File[]) => {
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    inputRef.current!.files = transfer.files;
    setFiles(files);
    onFiles?.(files);
  };

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files!);
    // Chrome empties the input when the file picker is cancelled.
    if (picked.length === 0) update(files);
    else update(props.multiple ? [...files, ...picked] : picked);
  };

  return (
    <div className="space-y-3">
      <label className="block space-y-2">
        <LabelText label={label} hint={hint} />
        <span className="border-muted-foreground bg-secondary has-focus-visible:outline-primary relative flex min-h-12 items-center justify-center gap-2 rounded-md border border-dashed px-3 py-2.5 font-medium has-focus-visible:outline-2">
          <ImagePlus aria-hidden />
          {text.addPhoto}
          <input
            ref={inputRef}
            type="file"
            accept={Object.keys(PHOTO_EXTENSIONS).join()}
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={pick}
            {...props}
          />
        </span>
      </label>
      {files.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li key={index} className="relative">
              {renderPhoto(file)}
              <button
                type="button"
                aria-label={`${text.removePhoto} ${file.name}`}
                className="focus-visible:outline-primary absolute top-1 left-1 grid size-9 cursor-pointer place-items-center rounded-full bg-black/70 text-white hover:bg-black focus-visible:outline-2"
                onClick={() => update(files.filter((_, i) => i !== index))}
              >
                <X aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PhotoInput;
