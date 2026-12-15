"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Loader2,
  Package,
  Pencil,
  Sparkles,
  Star,
  Trash2,
} from "lucide-react";

export type PlansAdminPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  features: string[];
  isActive: boolean;
};

const empty = {
  name: "",
  description: "",
  price: "",
  durationMinutes: "",
  features: "",
  isActive: true,
};

export default function PlansAdmin({ plans }: { plans: PlansAdminPlan[] }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);

  function fill(p: PlansAdminPlan) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      durationMinutes: String(p.durationMinutes),
      features: p.features.join(", "),
      isActive: p.isActive,
    });
  }

  async function remove(id: string) {
    if (!confirm("Eliminar este plano?")) return;
    await fetch(`/api/admin/plans/${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const price = parseFloat(form.price.replace(",", "."));
    const durationMinutes = parseInt(form.durationMinutes, 10);
    const features = form.features
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const body = {
      name: form.name,
      description: form.description,
      price,
      durationMinutes,
      features,
      isActive: form.isActive,
    };
    const url = editingId ? `/api/admin/plans/${editingId}` : "/api/admin/plans";
    const method = editingId ? "PUT" : "POST";
    await fetch(url, { method, body: JSON.stringify(body) });
    setSaving(false);
    setEditingId(null);
    setForm(empty);
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Package className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">Planos atuais</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {plans.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">
              Sem planos.
            </p>
          )}
          {plans.map((p) => (
            <div key={p.id} className="flex items-start gap-3 px-5 py-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Star className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {p.name}
                  </p>
                  {!p.isActive && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                      inativo
                    </span>
                  )}
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                  {p.description}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {p.price.toLocaleString("pt-PT", {
                    style: "currency",
                    currency: "EUR",
                  })}
                  <span className="ml-1 text-xs font-normal text-slate-500">
                    · {p.durationMinutes} min
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.features.map((f) => (
                    <span
                      key={f}
                      className="rounded-full bg-slate-50 px-2 py-0.5 text-xs text-slate-600"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  onClick={() => fill(p)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
                  title="Editar"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(p.id)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  title="Eliminar"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <form
        onSubmit={submit}
        className="h-fit rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          {editingId ? <Pencil className="h-4 w-4 text-blue-600" /> : <Sparkles className="h-4 w-4 text-blue-600" />}
          {editingId ? "Editar plano" : "Novo plano"}
        </h3>
        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Nome</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Descrição</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Preço (€)</span>
              <input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-700">Duração (min)</span>
              <input
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </label>
          </div>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">
              Características (vírgulas)
            </span>
            <input
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300"
            />
            Ativo
          </label>
        </div>
        <button
          disabled={saving}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {editingId ? "Guardar" : "Criar plano"}
        </button>
      </form>
    </div>
  );
}