"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import { clearUser, getUser } from "@/lib/session";

interface ExercisePlan {
  id: string;
  title: string;
  items: { id: string; snapshotName: string; dose: Record<string, unknown> }[];
}

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
}

export default function PacientePage() {
  const router = useRouter();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [plans, setPlans] = useState<ExercisePlan[]>([]);
  const [status, setStatus] = useState("");
  const [tokenReady, setTokenReady] = useState(false);

  const [location, setLocation] = useState("");
  const [intensity, setIntensity] = useState(5);
  const [trigger, setTrigger] = useState("EXERCISE");
  const [duration, setDuration] = useState("MINUTES_10_30");
  const [note, setNote] = useState("");

  const [planItemId, setPlanItemId] = useState("");
  const [difficulty, setDifficulty] = useState(3);
  const [painDuring, setPainDuring] = useState(false);
  const [painIntensity, setPainIntensity] = useState(0);

  useEffect(() => {
    setTokenReady(!!getToken());
  }, []);

  const loadPatient = async () => {
    try {
      setStatus("Cargando plan...");
      const data = await apiGet<Patient[]>("/patients");
      if (data.length === 0) {
        setStatus("No hay paciente asignado.");
        return;
      }
      setPatient(data[0]);
      const planData = await apiGet<ExercisePlan[]>(`/patients/${data[0].id}/exercise-plans`);
      setPlans(planData);
      setStatus("");
    } catch (error) {
      setStatus("No se pudo cargar el plan.");
    }
  };

  useEffect(() => {
    if (tokenReady) {
      loadPatient();
    }
  }, [tokenReady]);

  const submitPainEvent = async () => {
    if (!patient) return;
    try {
      setStatus("Registrando dolor...");
      const result = await apiPost(`/patients/${patient.id}/pain-events`, {
        occurredAt: new Date().toISOString(),
        location,
        intensity,
        trigger,
        duration,
        note
      }, { queueOnFail: true });
      if ("queued" in result) {
        setStatus("Sin conexión. Evento guardado para sincronizar.");
      } else {
        setStatus("Evento registrado.");
      }
      setLocation("");
      setNote("");
    } catch (error) {
      setStatus("No se pudo registrar el dolor.");
    }
  };

  const submitCompletion = async () => {
    if (!patient) return;
    try {
      setStatus("Guardando cumplimiento...");
      const result = await apiPost(`/patients/${patient.id}/exercise-completions`, {
        planItemId,
        completedAt: new Date().toISOString(),
        difficulty,
        painDuring,
        painIntensity: painDuring ? painIntensity : undefined
      }, { queueOnFail: true });
      if ("queued" in result) {
        setStatus("Sin conexión. Cumplimiento guardado para sincronizar.");
      } else {
        setStatus("Cumplimiento registrado.");
      }
      setPlanItemId("");
    } catch (error) {
      setStatus("No se pudo registrar el cumplimiento.");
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
        <span className="badge">PWA paciente</span>
        <h1 className="text-3xl display">Inicia sesión para continuar</h1>
        <p className="small">Necesitas credenciales para acceder a tu plan.</p>
        <Link href="/login" className="button-primary">Ir a login</Link>
      </main>
    );
  }

  return (
    <main className="container-shell space-y-6">
      <header className="flex flex-col gap-4">
        <span className="badge">PWA paciente</span>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl display">Registro rápido</h1>
            <p className="small">Eventos de dolor en 20-30 segundos y ejercicios con guía clara.</p>
            {user && <p className="small">Sesión activa: {user.email}</p>}
          </div>
          <div className="flex gap-3">
            <Link href="/" className="button-outline">Inicio</Link>
            <button onClick={handleLogout} className="button-outline">Salir</button>
          </div>
        </div>
      </header>

      <section className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="card-title">Paciente</p>
            <p className="small">{patient ? `${patient.firstName} ${patient.lastName}` : "Sin asignación"}</p>
          </div>
          <button className="button-primary" onClick={loadPatient}>Actualizar plan</button>
        </div>
        {status && <p className="small">{status}</p>}
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-5 space-y-4">
          <h2 className="text-xl display">Registrar dolor</h2>
          <div>
            <label className="label">Ubicación</label>
            <input className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ej. hombro derecho" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Intensidad (0-10)</label>
              <input className="input-field" type="number" min={0} max={10} value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Disparador</label>
              <select className="input-field" value={trigger} onChange={(e) => setTrigger(e.target.value)}>
                <option value="EXERCISE">Ejercicio</option>
                <option value="SITTING">Sentado</option>
                <option value="RUNNING">Correr</option>
                <option value="LIFTING">Cargar</option>
                <option value="SLEEPING">Dormir</option>
                <option value="STRESS">Estrés</option>
                <option value="OTHER">Otro</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Duración</label>
            <select className="input-field" value={duration} onChange={(e) => setDuration(e.target.value)}>
              <option value="MINUTES_0_10">0-10 min</option>
              <option value="MINUTES_10_30">10-30 min</option>
              <option value="MINUTES_30_60">30-60 min</option>
              <option value="HOURS_1_3">1-3 horas</option>
              <option value="HOURS_3_PLUS">3+ horas</option>
            </select>
          </div>
          <div>
            <label className="label">Nota breve (opcional)</label>
            <textarea className="input-field" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button className="button-primary" onClick={submitPainEvent} disabled={!patient}>Guardar evento</button>
        </div>

        <div className="glass-card p-5 space-y-4">
          <h2 className="text-xl display">Cumplimiento de ejercicio</h2>
          <div>
            <label className="label">Plan item ID</label>
            <input className="input-field" value={planItemId} onChange={(e) => setPlanItemId(e.target.value)} placeholder="ID del ejercicio" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Dificultad (1-5)</label>
              <input className="input-field" type="number" min={1} max={5} value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Dolió durante</label>
              <select className="input-field" value={painDuring ? "yes" : "no"} onChange={(e) => setPainDuring(e.target.value === "yes")}>
                <option value="no">No</option>
                <option value="yes">Sí</option>
              </select>
            </div>
          </div>
          {painDuring && (
            <div>
              <label className="label">Intensidad dolor</label>
              <input className="input-field" type="number" min={0} max={10} value={painIntensity} onChange={(e) => setPainIntensity(Number(e.target.value))} />
            </div>
          )}
          <button className="button-primary" onClick={submitCompletion} disabled={!patient}>Registrar cumplimiento</button>
        </div>
      </section>

      <section className="glass-card p-5 space-y-3">
        <h2 className="text-xl display">Plan asignado</h2>
        <div className="grid gap-3">
          {plans.map((plan) => (
            <div key={plan.id} className="surface">
              <p className="card-title">{plan.title}</p>
              <ul className="small space-y-1">
                {plan.items.map((item) => (
                  <li key={item.id}>{item.snapshotName}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
