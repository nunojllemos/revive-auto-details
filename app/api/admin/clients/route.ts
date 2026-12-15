import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase();

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      _count: {
        select: { vehicles: true, bookings: true, washRecords: true },
      },
      washRecords: {
        orderBy: { serviceDate: "desc" },
        take: 1,
        select: { serviceDate: true, price: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const mapped = clients.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    createdAt: c.createdAt,
    vehicleCount: c._count.vehicles,
    bookingCount: c._count.bookings,
    washCount: c._count.washRecords,
    lastWash: c.washRecords[0] ?? null,
  }));

  return NextResponse.json(mapped);
}