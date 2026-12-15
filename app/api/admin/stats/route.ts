import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [bookingsToday, upcoming, pending, clients, revenue] = await Promise.all([
    prisma.booking.count({
      where: { washDate: { gte: today, lt: tomorrow }, status: { not: "CANCELLED" } },
    }),
    prisma.booking.count({
      where: { washDate: { gte: today }, status: { not: "CANCELLED" } },
    }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.client.count(),
    prisma.booking.aggregate({
      where: { status: "COMPLETED" },
      _sum: { priceAtBooking: true },
    }),
  ]);

  const recent = await prisma.booking.findMany({
    where: { status: { not: "CANCELLED" } },
    include: { client: true, plan: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return NextResponse.json({
    bookingsToday,
    upcoming,
    pending,
    clients,
    revenue: revenue._sum.priceAtBooking ?? 0,
    recent,
  });
}