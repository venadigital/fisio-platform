"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { clearUser, getUser } from "@/lib/session";

interface PatientMetric {
  id: string;
  firstName: string;
  lastName: string;
  metrics: {
    painAvg7: number;
    painAvg14: number;
    peaks72: number;
    adherence7: number;
  };
}

export default function ProfesionalDashboard() {
  const router = useRouter();
  const [patients, setPatients] = useState<PatientMetric[]>([]);
  const [status, setStatus] = useState<string>("");
  const [providerId, setProviderId] = useState<string | null>(null);
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    setTokenReady(!!getToken());
  }, []);

  const loadDashboard = async () => {
    try {
      setStatus("Cargando dashboard...");
      const provider = await apiGet<{ id: string }>("/providers/me");
      setProviderId(provider.id);
      const data = await apiGet<PatientMetric[]>(`/providers/${provider.id}/patients`);
      setPatients(data);
      setStatus("");
    } catch (error) {
      setStatus("No se pudo cargar el panel. Revisa tu sesión.");
    }
  };

  useEffect(() => {
    if (tokenReady) {
      loadDashboard();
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
        <span className="badge">Panel profesional</span>
        <h1 className="text-3xl display">Inicia sesión para continuar</h1>
        <p className="small">Necesitas credenciales para acceder al dashboard clínico.</p>
        <Link href="/login" className="button-primary">Ir a login</Link>
      </main>
    );
  }

  return (
    <main className="container-shell space-y-6">
      <header className="flex flex-col gap-4">
        <span className="badge">Panel profesional</span>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl display">Dashboard clínico</h1>
            <p className="small">Acceso rápido a tendencias, picos y adherencia en 10-15 segundos.</p>
            {user && <p className="small">Sesión activa: {user.email}</p>}
          </div>
          <div className="flex gap-3">
            <Link href="/profesional/agenda" className="button-outline">Agenda</Link>
            <Link href="/paciente" className="button-primary">Vista paciente</Link>
            <button onClick={handleLogout} className="button-outline">Salir</button>
          </div>
        </div>
      </header>

      <section className="glass-card p-6 space-y-2">
        <div className="flex items-center justify-between">
          <p className="card-title">Pacientes asignados</p>
          {providerId && <span className="small">Proveedor ID: {providerId}</span>}
        </div>
        <button className="button-primary" onClick={loadDashboard}>Refrescar dashboard</button>
        {status && <p className="small">{status}</p>}
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {patients.map((patient) => (
          <div key={patient.id} className="glass-card p-5 space-y-3">
            <div>
              <h3 className="text-xl display">{patient.firstName} {patient.lastName}</h3>
              <p className="small">ID {patient.id}</p>
            </div>
            <div className="space-y-1">
              <p className="small">Dolor 7 días: {patient.metrics.painAvg7}/10</p>
              <p className="small">Dolor 14 días: {patient.metrics.painAvg14}/10</p>
              <p className="small">Picos 72h: {patient.metrics.peaks72}</p>
              <p className="small">Adherencia 7d: {patient.metrics.adherence7}%</p>
            </div>
            <Link className="action-pill" href={`/profesional/pacientes/${patient.id}`}>
              Ver ficha
            </Link>
          </div>
        ))}
      </section>
    </main>
  );
}
