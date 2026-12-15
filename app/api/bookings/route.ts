import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validations";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const plan = await prisma.plan.findUnique({ where: { id: data.planId } });
  if (!plan || !plan.isActive) {
    return NextResponse.json({ error: "Plano não disponível" }, { status: 400 });
  }

  const washDate = new Date(data.washDate);
  const pickupDate = data.pickupDate ? new Date(data.pickupDate) : null;
  const deliveryDate = data.deliveryDate ? new Date(data.deliveryDate) : null;

  if (Number.isNaN(washDate.getTime())) {
    return NextResponse.json({ error: "Data de lavagem inválida" }, { status: 400 });
  }
  if (data.pickupDelivery && (!pickupDate || !deliveryDate)) {
    return NextResponse.json(
      { error: "Para recolha e entrega é preciso ambas as datas" },
      { status: 400 },
    );
  }

  const client = await prisma.client.upsert({
    where: { email: data.email.toLowerCase() },
    update: { name: data.name, phone: data.phone },
    create: {
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
    },
  });

  const vehicle = await prisma.vehicle.findFirst({
    where: {
      clientId: client.id,
      make: data.vehicle.make,
      model: data.vehicle.model,
      year: data.vehicle.year,
      type: data.vehicle.type,
    },
  });

  const vehicleData = {
    make: data.vehicle.make,
    model: data.vehicle.model,
    year: data.vehicle.year,
    type: data.vehicle.type,
  };

  const vehicleRef = vehicle ?? (await prisma.vehicle.create({
    data: { ...vehicleData, clientId: client.id },
  }));

  const booking = await prisma.booking.create({
    data: {
      clientId: client.id,
      vehicleId: vehicleRef.id,
      planId: plan.id,
      pickupDelivery: data.pickupDelivery,
      pickupDate,
      washDate,
      deliveryDate,
      priceAtBooking: plan.price,
      notes: data.notes,
    },
    include: {
      client: true,
      vehicle: true,
      plan: true,
    },
  });

  return NextResponse.json(booking, { status: 201 });
}