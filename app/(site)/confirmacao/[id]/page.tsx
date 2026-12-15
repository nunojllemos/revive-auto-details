import Link from "next/link";
import { notFound } from "next/navigation";
import {
    CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  DoorOpen,
  Package,
  User as UserIcon,
  Car,
  EuroIcon,
  Sparkles
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ConfirmacaoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      client: true,
      vehicle: true,
      plan: true,
    },
  });

  if (!booking) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft className="h-4 w-4" /> Voltar ao início
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Reserva confirmada!</h1>
            <p className="text-sm text-slate-600">
              Referência: <span className="font-mono font-medium">#{booking.id.slice(-6)}</span>
            </p>
          </div>
        </div>

        <p className="mt-6 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
          Enviámos um resumo para <strong>{booking.client.email}</strong>. Vamos
          confirmar a hora por telefone e email em breve.
        </p>

        <dl className="mt-6 divide-y divide-slate-100 border-t border-slate-100 text-sm">
          <div className="flex items-center justify-between py-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <UserIcon className="h-4 w-4" /> Cliente
            </dt>
            <dd className="font-medium text-slate-900">{booking.client.name}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <Car className="h-4 w-4" /> Viatura
            </dt>
            <dd className="font-medium text-slate-900">
              {booking.vehicle.make} {booking.vehicle.model} ({booking.vehicle.year})
            </dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <Sparkles className="h-4 w-4" /> Plano
            </dt>
            <dd className="font-medium text-slate-900">{booking.plan.name}</dd>
          </div>
          <div className="flex items-center justify-between py-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <CalendarCheck2 className="h-4 w-4" /> Lavagem
            </dt>
            <dd className="text-right font-medium text-slate-900">
              {formatDateTime(booking.washDate)}
            </dd>
          </div>
          {booking.pickupDelivery && (
            <>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-slate-600">
                  <DoorOpen className="h-4 w-4" /> Recolha
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(booking.pickupDate!)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2 text-slate-600">
                  <Package className="h-4 w-4" /> Entrega
                </dt>
                <dd className="text-right font-medium text-slate-900">
                  {formatDateTime(booking.deliveryDate!)}
                </dd>
              </div>
            </>
          )}
          <div className="flex items-center justify-between py-3">
            <dt className="flex items-center gap-2 text-slate-600">
              <EuroIcon className="h-4 w-4" /> Preço indicativo
            </dt>
            <dd className="font-medium text-slate-900">
              {formatPrice(booking.priceAtBooking)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-medium text-slate-900">Próximos passos:</p>
          <ul className="mt-2 space-y-1.5">
            <li>
              1. Receberá um email com o resumo e o valor final do serviço.
            </li>
            <li>
              2. Confirmamos o serviço por telefone 24h antes da data marcada.
            </li>
          </ul>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}