import { confirmToClient, notifyRatboi } from "@/data/bookingEmail";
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

  const photos = await saveBooking(booking.data);
  await notifyRatboi(booking.data, photos);
  // Ratboi has the request by now: an error would make the client send it twice.
  await confirmToClient(booking.data).catch(console.error);

  return new Response(null, { status: 201 });
}
