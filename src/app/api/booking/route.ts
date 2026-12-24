import { MAX_UPLOAD_BYTES, parseBooking } from "@/data/bookingSchema";
import { saveBooking } from "@/data/bookingStore";

export async function POST(request: Request) {
  const length = request.headers.get("content-length");
  if (!length) return new Response(null, { status: 411 });
  if (Number(length) > MAX_UPLOAD_BYTES)
    return new Response(null, { status: 413 });

  const booking = parseBooking(await request.formData());
  if (!booking.success)
    return Response.json(booking.error.flatten(), { status: 400 });

  await saveBooking(booking.data);
  return new Response(null, { status: 201 });
}
