import { useRef, useState, type ChangeEvent, type PointerEvent } from "react";

import type { BookingText } from "@/data/bookingText";

import { PhotoInput } from "./BookingFields";
import { Button } from "./ui/button";

// iOS Safari cannot draw full-size phone photos on a canvas.
const MAX_SIDE = 1600;

type Props = {
  text: BookingText;
  onMark: (marked: Blob | null) => void;
};

const PlacementPhoto = ({ text, onMark }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  const draw = (image: HTMLImageElement) => {
    const canvas = canvasRef.current!;
    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
    );
    canvas.width = image.naturalWidth * scale;
    canvas.height = image.naturalHeight * scale;
    canvas
      .getContext("2d")!
      .drawImage(image, 0, 0, canvas.width, canvas.height);
    onMark(null);
  };

  const load = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setImage(null);
    onMark(null);
    if (!file) return;

    const image = new Image();
    image.src = URL.createObjectURL(file);
    await image.decode();
    draw(image);
    setImage(image);
  };

  const position = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    const scale = canvas.width / box.width;
    return [
      (event.clientX - box.left) * scale,
      (event.clientY - box.top) * scale,
    ] as const;
  };

  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    canvas.setPointerCapture(event.pointerId);
    const context = canvas.getContext("2d")!;
    context.strokeStyle = "red";
    context.lineWidth = Math.max(canvas.width, canvas.height) / 100;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(...position(event));
  };

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const context = event.currentTarget.getContext("2d")!;
    context.lineTo(...position(event));
    context.stroke();
  };

  return (
    <>
      <PhotoInput
        name="placementPhoto"
        label={text.placementPhoto}
        hint={text.optional}
        onChange={load}
      />
      <div hidden={!image} className="space-y-3">
        <p className="text-muted-foreground">{text.placementMark}</p>
        <canvas
          ref={canvasRef}
          className="max-h-96 max-w-full cursor-crosshair touch-none rounded-md"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={(event) =>
            event.currentTarget.toBlob(onMark, "image/jpeg", 0.9)
          }
        />
        <Button
          type="button"
          variant="secondary"
          onClick={() => image && draw(image)}
        >
          {text.placementClear}
        </Button>
      </div>
    </>
  );
};

export default PlacementPhoto;
