import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      vehicles: true,
      bookings: {
        include: { vehicle: true, plan: true },
        orderBy: { washDate: "desc" },
      },
      washRecords: {
        include: { vehicle: true, plan: true },
        orderBy: { serviceDate: "desc" },
      },
    },
  });

  if (!client) {
    return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  return NextResponse.json(client);
}