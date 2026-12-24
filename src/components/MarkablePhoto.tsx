import {
  useCallback,
  useEffect,
  useRef,
  type MutableRefObject,
  type PointerEvent,
} from "react";

import type { BookingText } from "@/data/bookingText";

import { Button } from "./ui/button";

// iOS Safari cannot draw full-size phone photos on a canvas.
const MAX_SIDE = 1600;

const position = ({
  currentTarget: canvas,
  clientX,
  clientY,
}: PointerEvent<HTMLCanvasElement>) => {
  const box = canvas.getBoundingClientRect();
  const scale = canvas.width / box.width;
  return [(clientX - box.left) * scale, (clientY - box.top) * scale] as const;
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

type Props = {
  file: File;
  text: BookingText;
  marked: MutableRefObject<Blob | null>;
};

const MarkablePhoto = ({ file, text, marked }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>();

  const reset = useCallback(() => {
    const canvas = canvasRef.current!;
    const image = imageRef.current!;
    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
    );
    canvas.width = image.naturalWidth * scale;
    canvas.height = image.naturalHeight * scale;
    canvas
      .getContext("2d")!
      .drawImage(image, 0, 0, canvas.width, canvas.height);
    marked.current = null;
  }, [marked]);

  useEffect(() => {
    const image = new Image();
    imageRef.current = image;
    image.onload = reset;
    image.src = URL.createObjectURL(file);
    return () => {
      image.onload = null;
      URL.revokeObjectURL(image.src);
      marked.current = null;
    };
  }, [file, marked, reset]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="max-h-96 max-w-full cursor-crosshair touch-none rounded-md"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={(event) =>
          event.currentTarget.toBlob(
            (blob) => (marked.current = blob),
            "image/jpeg",
            0.9,
          )
        }
      />
      <p className="text-muted-foreground my-2">{text.placementMark}</p>
      <Button type="button" variant="secondary" onClick={reset}>
        {text.placementClear}
      </Button>
    </>
  );
};

export default MarkablePhoto;
