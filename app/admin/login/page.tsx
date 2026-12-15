import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-lg font-bold text-slate-900">Revive Admin</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Inicie sessão para aceder à gestão
        </p>
        <div className="mt-6">
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
