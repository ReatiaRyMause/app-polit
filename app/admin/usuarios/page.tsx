import { auth } from "@/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import UsuariosManager from "@/components/UsuariosManager";
import CronConfig from "@/components/CronConfig";

export default async function UsuariosPage() {
  const session = await auth();
  const user = session?.user as any;
  if (user?.role !== "ADMIN") redirect("/dashboard");

  const usuarios = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Administración</h1>
        <p className="text-gray-500 text-sm mt-1">Usuarios y configuración del sistema</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <UsuariosManager usuarios={usuarios} />
        </div>
        <div>
          <CronConfig />
        </div>
      </div>
    </div>
  );
}
