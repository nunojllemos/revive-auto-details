import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  DollarSign,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [
    totalBookings,
    pendingBookings,
    totalClients,
    totalRevenue,
    recent,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.client.count(),
    prisma.booking.aggregate({ _sum: { priceAtBooking: true } }),
    prisma.booking.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: { client: true, plan: true },
    }),
  ]);

  const stats = [
    { label: "Reservas", value: String(totalBookings), icon: CalendarDays },
    { label: "Pendentes", value: String(pendingBookings), icon: Clock },
    { label: "Clientes", value: String(totalClients), icon: Users },
    {
      label: "Faturação",
      value: formatPrice(totalRevenue._sum.priceAtBooking ?? 0),
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <s.icon className="h-4 w-4" />
              {s.label}
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-bold text-slate-900">Reservas recentes</h2>
          <Link
            href="/admin/agenda"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Ver agenda <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {recent.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              Ainda não há reservas.
            </p>
          ) : (
            recent.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {b.client.name} · {b.plan.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {formatDateTime(b.washDate)}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-slate-900">
                  {formatPrice(b.priceAtBooking)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
