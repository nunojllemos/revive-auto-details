import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BOOKING_STATUS_LABELS, formatPrice } from "@/lib/utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("start");
  const endParam = searchParams.get("end");

  if (!startParam || !endParam) {
    return NextResponse.json({ error: "Faltam parâmetros" }, { status: 400 });
  }

  const start = new Date(startParam);
  const end = new Date(endParam);

  const bookings = await prisma.booking.findMany({
    where: {
      status: { not: "CANCELLED" },
      OR: [
        { washDate: { gte: start, lt: end } },
        { pickupDate: { gte: start, lt: end } },
        { deliveryDate: { gte: start, lt: end } },
      ],
    },
    include: {
      client: true,
      vehicle: true,
      plan: true,
    },
    orderBy: { washDate: "asc" },
  });

  const events = bookings.map((b) => ({
    id: b.id,
    title: `${b.client.name} — ${b.vehicle.make} ${b.vehicle.model} (${b.plan.name} ${formatPrice(b.priceAtBooking)})`,
    start: b.washDate,
    end: new Date(b.washDate.getTime() + b.plan.durationMinutes * 60000),
    backgroundColor: b.pickupDelivery ? "#7c3aed" : "#2563eb",
    extendedProps: {
      client: b.client.name,
      phone: b.client.phone,
      email: b.client.email,
      vehicle: `${b.vehicle.make} ${b.vehicle.model} ${b.vehicle.year} (${b.vehicle.type})`,
      plan: b.plan.name,
      price: b.priceAtBooking,
      status: b.status,
      statusLabel: BOOKING_STATUS_LABELS[b.status],
      paymentStatus: b.paymentStatus,
      pickupDelivery: b.pickupDelivery,
      pickupDate: b.pickupDate,
      washDate: b.washDate,
      deliveryDate: b.deliveryDate,
      notes: b.notes,
    },
  }));

  return NextResponse.json(events);
}