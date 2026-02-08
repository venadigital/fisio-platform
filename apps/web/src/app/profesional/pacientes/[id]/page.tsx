"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { clearUser, getUser } from "@/lib/session";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface PainEvent {
  id: string;
  occurredAt: string;
  location: string;
  intensity: number;
}

interface ExercisePlan {
  id: string;
  title: string;
  items: { id: string; snapshotName: string }[];
}

interface Session {
  id: string;
  occurredAt: string;
  notes?: string;
}

export default function PacienteDetalle({ params }: { params: { id: string } }) {
  const router = useRouter();
  const patientId = params.id;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [painEvents, setPainEvents] = useState<PainEvent[]>([]);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [status, setStatus] = useState("");
  const [tokenReady, setTokenReady] = useState(false);

  const [sessionNotes, setSessionNotes] = useState("");
  const [sessionObjective, setSessionObjective] = useState("");

  const [planTitle, setPlanTitle] = useState("");
  const [planGoal, setPlanGoal] = useState("");
  const [exerciseId, setExerciseId] = useState("");

  useEffect(() => {
    setTokenReady(!!getToken());
  }, []);

  const loadData = async () => {
    try {
      setStatus("Cargando ficha...");
      const [patientData, painData, plansData, sessionsData] = await Promise.all([
        apiGet<Patient>(`/patients/${patientId}`),
        apiGet<PainEvent[]>(`/patients/${patientId}/pain-events`),
        apiGet<ExercisePlan[]>(`/patients/${patientId}/exercise-plans`),
        apiGet<Session[]>(`/patients/${patientId}/sessions`)
      ]);
      setPatient(patientData);
      setPainEvents(painData);
      setPlans(plansData);
      setSessions(sessionsData);
      setStatus("");
    } catch (error) {
      setStatus("No se pudo cargar la ficha.");
    }
  };

  useEffect(() => {
    if (tokenReady) {
      loadData();
    }
  }, [tokenReady]);

  const submitSession = async () => {
    try {
      setStatus("Guardando sesión...");
      await apiPost(`/patients/${patientId}/sessions`, {
        occurredAt: new Date().toISOString(),
        notes: sessionNotes,
        objective: sessionObjective,
        interventions: [{ type: "Manual", notes: "", durationMin: 20 }]
      });
      setSessionNotes("");
      setSessionObjective("");
      await loadData();
    } catch (error) {
      setStatus("No se pudo guardar la sesión.");
    }
  };

  const submitPlan = async () => {
    try {
      setStatus("Creando plan...");
      await apiPost(`/patients/${patientId}/exercise-plans`, {
        title: planTitle,
        goal: planGoal,
        startDate: new Date().toISOString(),
        items: [
          {
            exerciseId,
            dose: { series: 3, reps: 12, frecuencia: "diario" },
            dayOfWeek: 1
          }
        ]
      });
      setPlanTitle("");
      setPlanGoal("");
      setExerciseId("");
      await loadData();
    } catch (error) {
      setStatus("No se pudo crear el plan.");
    }
  };

  const handleLogout = () => {
    clearToken();
    clearUser();
    router.push("/login");
  };

  const user = getUser();

  if (!tokenReady) {
    return (
      <main className="container-shell space-y-4">
        <span className="badge">Ficha paciente</span>
        <h1 className="text-3xl display">Inicia sesión para continuar</h1>
        <Link href="/login" className="button-primary">Ir a login</Link>
      </main>
    );
  }

  return (
    <main className="container-shell space-y-6">
      <header className="flex flex-col gap-3">
        <span className="badge">Ficha paciente</span>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl display">{patient ? `${patient.firstName} ${patient.lastName}` : "Paciente"}</h1>
            <p className="small">ID {patientId}</p>
            {user && <p className="small">Sesión activa: {user.email}</p>}
          </div>
          <div className="flex gap-3">
            <Link href="/profesional" className="button-outline">Volver</Link>
            <button onClick={handleLogout} className="button-outline">Salir</button>
          </div>
        </div>
      </header>

      {status && <p className="small">{status}</p>}

      <section className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-xl display">Eventos de dolor</h2>
          <div className="space-y-2">
            {painEvents.map((event) => (
              <div key={event.id} className="surface flex items-center justify-between">
                <div>
                  <p className="card-title">{event.location}</p>
                  <p className="small">{new Date(event.occurredAt).toLocaleDateString()}</p>
                </div>
                <span className="badge">{event.intensity}/10</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass-card p-5 space-y-3">
          <h2 className="text-xl display">Planes activos</h2>
          <div className="space-y-3">
            {plans.map((plan) => (
              <div key={plan.id} className="surface">
                <p className="card-title">{plan.title}</p>
                <p className="small">{plan.items.length} ejercicios</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-5 space-y-4">
          <h2 className="text-xl display">Registrar sesión</h2>
          <div>
            <label className="label">Objetivo de la semana</label>
            <input className="input-field" value={sessionObjective} onChange={(e) => setSessionObjective(e.target.value)} />
          </div>
          <div>
            <label className="label">Notas</label>
            <textarea className="input-field" rows={3} value={sessionNotes} onChange={(e) => setSessionNotes(e.target.value)} />
          </div>
          <button className="button-primary" onClick={submitSession}>Guardar sesión</button>
        </div>

        <div className="glass-card p-5 space-y-4">
          <h2 className="text-xl display">Nuevo plan</h2>
          <div>
            <label className="label">Título del plan</label>
            <input className="input-field" value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} />
          </div>
          <div>
            <label className="label">Objetivo</label>
            <input className="input-field" value={planGoal} onChange={(e) => setPlanGoal(e.target.value)} />
          </div>
          <div>
            <label className="label">Ejercicio ID</label>
            <input className="input-field" value={exerciseId} onChange={(e) => setExerciseId(e.target.value)} placeholder="ID del ejercicio" />
          </div>
          <button className="button-primary" onClick={submitPlan}>Crear plan</button>
        </div>
      </section>

      <section className="glass-card p-5 space-y-3">
        <h2 className="text-xl display">Sesiones recientes</h2>
        <div className="space-y-2">
          {sessions.map((session) => (
            <div key={session.id} className="surface">
              <p className="card-title">{new Date(session.occurredAt).toLocaleDateString()}</p>
              <p className="small">{session.notes || "Sin notas"}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
