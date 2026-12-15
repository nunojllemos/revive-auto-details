import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { washRecordSchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });
  }

  const parsed = washRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  const client = await prisma.client.findUnique({ where: { id } });
  if (!client) {
    return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  const vehicle = await prisma.vehicle.findFirst({
    where: { id: parsed.data.vehicleId, clientId: id },
  });
  if (!vehicle) {
    return NextResponse.json({ error: "Viatura não encontrada" }, { status: 404 });
  }

  const plan = await prisma.plan.findUnique({
    where: { id: parsed.data.planId },
  });
  if (!plan) {
    return NextResponse.json({ error: "Plano não encontrado" }, { status: 404 });
  }

  const record = await prisma.washRecord.create({
    data: {
      clientId: id,
      vehicleId: vehicle.id,
      planId: plan.id,
      serviceDate: new Date(parsed.data.serviceDate),
      price: parsed.data.price,
      notes: parsed.data.notes,
      bookingId: parsed.data.bookingId ?? null,
    },
  });

  return NextResponse.json(record, { status: 201 });
}