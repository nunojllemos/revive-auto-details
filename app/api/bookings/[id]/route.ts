import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { client: true, vehicle: true, plan: true },
  });
  if (!booking) {
    return NextResponse.json({ error: "Marcação não encontrada" }, { status: 404 });
  }
  return NextResponse.json(booking);
}