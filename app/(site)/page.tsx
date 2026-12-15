import Link from "next/link";
import {
  ArrowRight,
  Car,
  Clock,
  Home as HomeIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const plans = await prisma.plan.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_70%_20%,#1e3a8a_0%,transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-200">
            <ShieldCheck className="h-4 w-4" /> Detailing profissional
          </p>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-6xl">
            O seu carro merece cuidados{" "}
            <span className="text-blue-400">de topo</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-slate-300">
            Reserve a lavagem ou detailing do seu veículo em menos de 2 minutos.
            Escolha o plano, a data e fique descansado — nós tratamos do resto,
            com recolha e entrega ao domicílio.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/reservar"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              Reservar agora <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#planos"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 px-6 py-3 font-semibold text-slate-200 transition hover:border-slate-400"
            >
              Ver planos
            </a>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
          {[
            { Icon: Car, title: "Todos os veículos", desc: "SUV, citadinos, comerciais e motas." },
            { Icon: Clock, title: "Marcação rápida", desc: "Escolha o dia e a hora que lhe convinham." },
            { Icon: HomeIcon, title: "Recolha ao domicílio", desc: "Vamos buscar e entregamos o carro no seu endereço." },
          ].map((f) => (
            <div key={f.title} className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <f.Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="planos" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Planos de lavagem</h2>
          <p className="mt-3 text-slate-600">
            Preços aproximados para teres uma ideia do orçamento. O valor final é
            confirmado antes do serviço.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {plans.map((plan, i) => (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl border p-6 ${
                i === 1
                  ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p
                className={`mt-1 text-sm ${i === 1 ? "text-blue-100" : "text-slate-600"}`}
              >
                {plan.description}
              </p>
              <p className="mt-6 text-3xl font-bold">
                {formatPrice(plan.price)}
                <span className="text-sm font-normal"> / lavagem</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className={i === 1 ? "text-blue-200" : "text-blue-600"}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/reservar"
                className={`mt-8 rounded-xl px-4 py-2.5 text-center font-semibold transition ${
                  i === 1
                    ? "bg-white text-blue-600 hover:bg-blue-50"
                    : "bg-slate-900 text-white hover:bg-slate-800"
                }`}
              >
                Escolher este plano
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}