"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiPost } from "@/lib/api";
import { setToken } from "@/lib/auth";
import { setUser } from "@/lib/session";

interface LoginResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    roles: string[];
    clinicId: string;
  };
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string>("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("Iniciando sesión...");
    try {
      const response = await apiPost<LoginResponse>("/auth/login", { email, password });
      if ("accessToken" in response) {
        setToken(response.accessToken);
        setUser(response.user);
        if (response.user.roles.includes("PATIENT")) {
          router.push("/paciente");
        } else {
          router.push("/profesional");
        }
      }
    } catch (error) {
      setStatus("Credenciales inválidas o servidor no disponible.");
      return;
    }
  };

  return (
    <main className="container-shell">
      <div className="grid-shell items-start">
        <div className="space-y-6 motion-fade">
          <span className="badge">Acceso</span>
          <h1 className="text-4xl display">Ingreso seguro al panel clínico</h1>
          <p className="small max-w-md">
            Usa tus credenciales del centro para acceder a la plataforma. El sistema redirige automáticamente a la vista de
            paciente o profesional según tu rol.
          </p>
          <Link href="/" className="button-outline">Volver al inicio</Link>
        </div>
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 motion-fade delay-1">
          <div>
            <label className="label">Email</label>
            <input className="input-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input className="input-field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="button-primary">Ingresar</button>
          {status && <p className="small">{status}</p>}
        </form>
      </div>
    </main>
  );
}
