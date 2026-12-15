import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingUpdateSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }

  const parsed = bookingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return NextResponse.json({ error: "Marcação não encontrada" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = {};
  if (data.status) updateData.status = data.status;
  if (data.paymentStatus) updateData.paymentStatus = data.paymentStatus;
  if (data.washDate) updateData.washDate = new Date(data.washDate);
  if (data.pickupDate !== undefined) {
    updateData.pickupDate = data.pickupDate ? new Date(data.pickupDate) : null;
  }
  if (data.deliveryDate !== undefined) {
    updateData.deliveryDate = data.deliveryDate ? new Date(data.deliveryDate) : null;
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: updateData,
  });

  if (data.status === "COMPLETED") {
    const isDuplicate = await prisma.washRecord.findFirst({
      where: { bookingId: id },
    });
    if (!isDuplicate) {
      await prisma.washRecord.create({
        data: {
          clientId: booking.clientId,
          vehicleId: booking.vehicleId,
          planId: booking.planId,
          serviceDate: booking.washDate,
          price: booking.priceAtBooking,
          notes: booking.notes,
          bookingId: booking.id,
        },
      });
    }
  }

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) {
    return NextResponse.json({ error: "Marcação não encontrada" }, { status: 404 });
  }

  await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
  return NextResponse.json({ ok: true });
}