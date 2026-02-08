"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { clearUser, getUser } from "@/lib/session";

interface Appointment {
  id: string;
  scheduledAt: string;
  status: string;
  patient: { firstName: string; lastName: string };
  provider: { user: { email: string } };
}

export default function AgendaPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [status, setStatus] = useState("");
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    setTokenReady(!!getToken());
  }, []);

  const loadAgenda = async () => {
    try {
      setStatus("Cargando agenda...");
      const data = await apiGet<Appointment[]>("/appointments");
      setAppointments(data);
      setStatus("");
    } catch (error) {
      setStatus("No se pudo cargar la agenda.");
    }
  };

  useEffect(() => {
    if (tokenReady) {
      loadAgenda();
    }
  }, [tokenReady]);

  const handleLogout = () => {
    clearToken();
    clearUser();
    router.push("/login");
  };

  const user = getUser();

  if (!tokenReady) {
    return (
      <main className="container-shell space-y-4">
        <span className="badge">Agenda</span>
        <h1 className="text-3xl display">Inicia sesión para continuar</h1>
        <Link href="/login" className="button-primary">Ir a login</Link>
      </main>
    );
  }

  return (
    <main className="container-shell space-y-6">
      <header className="flex flex-col gap-3">
        <span className="badge">Agenda</span>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl display">Programación diaria</h1>
            {user && <p className="small">Sesión activa: {user.email}</p>}
          </div>
          <div className="flex gap-3">
            <Link href="/profesional" className="button-outline">Volver al dashboard</Link>
            <button onClick={handleLogout} className="button-outline">Salir</button>
          </div>
        </div>
      </header>

      <section className="glass-card p-6 space-y-4">
        <button className="button-primary" onClick={loadAgenda}>Actualizar agenda</button>
        {status && <p className="small">{status}</p>}
      </section>

      <section className="grid gap-4">
        {appointments.map((appt) => (
          <div key={appt.id} className="glass-card p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-xl display">{appt.patient.firstName} {appt.patient.lastName}</h3>
              <p className="small">Profesional: {appt.provider.user.email}</p>
            </div>
            <div className="text-right">
              <p className="small">{new Date(appt.scheduledAt).toLocaleString()}</p>
              <span className="badge">{appt.status}</span>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
