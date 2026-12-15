"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Loader2,
  Package,
} from "lucide-react";
import { formatPrice, VEHICLE_TYPES } from "@/lib/utils";

type BookingPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  features: string[];
};

const STEPS = ["Viatura", "Plano", "Data e recolha", "Dados"];

export default function BookingWizard({ plans }: { plans: BookingPlan[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [vehicle, setVehicle] = useState({
    type: "HATCHBACK",
    make: "",
    model: "",
    year: new Date().getFullYear(),
  });
  const [planId, setPlanId] = useState<string | null>(null);
  const [pickupDelivery, setPickupDelivery] = useState(false);
  const [washDate, setWashDate] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  const [contact, setContact] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });

  const selectedPlan = plans.find((p) => p.id === planId);

  const vehicleValid = vehicle.make.trim() !== "" && vehicle.model.trim() !== "";

  function canContinue() {
    if (step === 0) return vehicleValid;
    if (step === 1) return !!planId;
    if (step === 2) {
      if (washDate === "") return false;
      if (pickupDelivery && (pickupDate === "" || deliveryDate === "")) return false;
      return true;
    }
    return (
      contact.name.trim() !== "" &&
      contact.email.trim() !== "" &&
      contact.phone.trim() !== ""
    );
  }

  async function handleContinue() {
    if (step < 3) {
      setStep((s) => Math.min(3, s + 1));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          vehicle: {
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            type: vehicle.type,
          },
          planId,
          pickupDelivery,
          washDate,
          pickupDate: pickupDelivery ? pickupDate : undefined,
          deliveryDate: pickupDelivery ? deliveryDate : undefined,
          notes: contact.notes,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        setError(data.error ?? "Não foi possível criar a reserva");
        return;
      }
      router.push(`/confirmacao/${data.id}`);
    } catch {
      setError("Não foi possível criar a reserva");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ChevronLeft className="h-4 w-4" /> Voltar ao início
      </Link>

      {/* Barra de passos */}
      <ol className="mb-8 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                i < step
                  ? "bg-blue-600 text-white"
                  : i === step
                    ? "bg-blue-50 text-blue-700 ring-2 ring-blue-600"
                    : "bg-slate-100 text-slate-400"
              }`}
            >
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`hidden text-xs font-medium sm:block ${i <= step ? "text-slate-700" : "text-slate-400"}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
          </li>
        ))}
      </ol>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        {step === 0 && (
          <fieldset>
            <legend className="mb-1 text-lg font-semibold text-slate-900">A sua viatura</legend>
            <p className="mb-6 text-sm text-slate-600">
              Escolha o tipo de veículo e indique a marca e o modelo.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {VEHICLE_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setVehicle((v) => ({ ...v, type: t.value }))}
                  className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                    vehicle.type === t.value
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Marca</span>
                <input
                  value={vehicle.make}
                  onChange={(e) => setVehicle((v) => ({ ...v, make: e.target.value }))}
                  placeholder="Ex.: BMW"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Modelo</span>
                <input
                  value={vehicle.model}
                  onChange={(e) => setVehicle((v) => ({ ...v, model: e.target.value }))}
                  placeholder="Ex.: Série 3"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Ano</span>
                <input
                  type="number"
                  value={vehicle.year}
                  onChange={(e) => setVehicle((v) => ({ ...v, year: Number(e.target.value) }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <div>
            <h2 className="mb-1 text-lg font-semibold text-slate-900">Escolha o plano</h2>
            <p className="mb-6 text-sm text-slate-600">
              Valor aproximado para ter uma noção do orçamento.
            </p>
            <div className="space-y-3">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlanId(p.id)}
                  className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
                    planId === p.id
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div>
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <p className="mt-0.5 text-sm text-slate-600">{p.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {formatPrice(p.price)}
                    </p>
                    <p className="text-xs text-slate-500">/ lavagem</p>
                  </div>
                </button>
              ))}
            </div>
            {selectedPlan && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-900">Inclui:</p>
                <ul className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                  {selectedPlan.features.map((f) => (
                    <li key={f} className="flex gap-1.5">
                      <Check className="h-4 w-4 shrink-0 text-blue-600" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <fieldset>
            <legend className="mb-1 text-lg font-semibold text-slate-900">Data e recolha</legend>
            <p className="mb-6 text-sm text-slate-600">
              Escolha a data da lavagem. Com recolha e entrega, indique também as
              datas de recolha e de entrega.
            </p>

            <button
              type="button"
              onClick={() => setPickupDelivery((v) => !v)}
              className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                pickupDelivery
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <Package className={`h-5 w-5 ${pickupDelivery ? "text-blue-600" : "text-slate-400"}`} />
              <span>
                <span className="block font-medium text-slate-900">
                  Recolha e entrega ao domicílio
                </span>
                <span className="block text-sm text-slate-600">
                  Vamos buscar e entregamos o carro no seu endereço.
                </span>
              </span>
            </button>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">
                  Data de lavagem *
                </span>
                <input
                  type="datetime-local"
                  value={washDate}
                  onChange={(e) => setWashDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              {pickupDelivery ? (
                <>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">
                      Data de recolha
                    </span>
                    <input
                      type="datetime-local"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-slate-700">
                      Data de entrega
                    </span>
                    <input
                      type="datetime-local"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                    />
                  </label>
                </>
              ) : null}
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset>
            <legend className="mb-1 text-lg font-semibold text-slate-900">Os seus dados</legend>
            <p className="mb-6 text-sm text-slate-600">
              Vamos confirmar a reserva por email e telefone.
            </p>
            <div className="grid gap-4">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Nome</span>
                <input
                  value={contact.name}
                  onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Email</span>
                  <input
                    type="email"
                    value={contact.email}
                    onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Telefone</span>
                  <input
                    type="tel"
                    value={contact.phone}
                    onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700">Observações</span>
                <textarea
                  rows={3}
                  value={contact.notes}
                  onChange={(e) => setContact((c) => ({ ...c, notes: e.target.value }))}
                  placeholder="Opcional — manchas, interiores, etc."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                />
              </label>
            </div>
          </fieldset>
        )}

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue() || submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {step === 3 ? "Confirmar reserva" : "Continuar"}
            {step < 3 && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
