import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Car,
  Mail,
  Package,
  Phone,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  VEHICLE_TYPES,
  formatDateTime,
  formatPrice,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientAdminDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      vehicles: true,
      washRecords: {
        orderBy: { serviceDate: "desc" },
        include: { vehicle: true, plan: true },
      },
    },
  });
  if (!client) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/admin/clientes"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar a clientes
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700">
            <UserIcon className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{client.name}</h1>
            <p className="text-sm text-slate-500">
              Cliente desde {formatDateTime(client.createdAt)}
            </p>
          </div>
        </div>
        <dl className="mt-4 flex flex-col gap-1.5 text-sm sm:flex-row sm:gap-8">
          <dd className="flex items-center gap-2 text-slate-600">
            <Mail className="h-4 w-4" /> {client.email}
          </dd>
          <dd className="flex items-center gap-2 text-slate-600">
            <Phone className="h-4 w-4" /> {client.phone}
          </dd>
        </dl>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Car className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Veículos ({client.vehicles.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {client.vehicles.length === 0 && (
            <p className="px-5 py-6 text-center text-sm text-slate-500">
              Sem veículos registados.
            </p>
          )}
          {client.vehicles.map((v) => (
            <div key={v.id} className="flex items-center justify-between px-5 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {v.make} {v.model} ({v.year})
                </p>
                <p className="text-xs text-slate-500">
                  {VEHICLE_TYPES.find((t) => t.value === v.type)?.label ?? v.type}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Histórico de lavagens ({client.washRecords.length})
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {client.washRecords.length === 0 && (
            <p className="px-5 py-6 text-center text-sm text-slate-500">
              Ainda sem lavagens registadas.
            </p>
          )}
          {client.washRecords.map((w) => (
            <div key={w.id} className="flex items-center gap-3 px-5 py-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">
                  {w.plan.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {w.vehicle.make} {w.vehicle.model} · {formatDateTime(w.serviceDate)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold text-slate-900">
                {formatPrice(w.price)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
