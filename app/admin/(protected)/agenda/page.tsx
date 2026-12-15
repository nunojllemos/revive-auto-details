import { prisma } from "@/lib/prisma";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAgendaPage() {
  const bookings = await prisma.booking.findMany({
    orderBy: [{ washDate: "asc" }],
    take: 100,
    include: { client: true, plan: true, vehicle: true },
  });

  const groups: Record<string, typeof bookings> = {};
  for (const b of bookings) {
    const key = b.washDate.toISOString().slice(0, 10);
    (groups[key] ??= []).push(b);
  }
  const days = Object.keys(groups).sort();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Agenda</h1>
      <p className="mt-1 text-sm text-slate-500">
        Próximas lavagens, ordenadas por data.
      </p>

      {days.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
          Sem reservas agendadas.
        </p>
      ) : (
        <div className="mt-6 space-y-8">
          {days.map((day) => (
            <section key={day}>
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {formatDateTime(new Date(day + "T12:00:00"))}
              </h2>
              <div className="mt-2 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {groups[day].map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3"
                  >
                    <span className="w-20 shrink-0 text-sm font-semibold text-slate-900">
                      {b.washDate.toLocaleTimeString("pt-PT", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {b.client.name} · {b.plan.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {b.vehicle.make} {b.vehicle.model} ({b.vehicle.year})
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-slate-900">
                      {formatPrice(b.priceAtBooking)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
