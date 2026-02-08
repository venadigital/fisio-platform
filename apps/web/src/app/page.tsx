import Link from "next/link";

export default function HomePage() {
  const highlights = [
    {
      title: "Dolor en 30 segundos",
      description: "Registro rápido con ubicación, intensidad y disparador para llegar a sesión con contexto objetivo."
    },
    {
      title: "Ejercicios prescritos",
      description: "Videos cortos con puntos clave y errores comunes, sin biblioteca libre para pacientes."
    },
    {
      title: "Sesiones consistentes",
      description: "Plantillas de intervención y evolución clínica-operativa en un solo flujo."
    }
  ];

  return (
    <main className="container-shell">
      <header className="flex flex-col gap-6">
        <span className="badge">Extensión digital de la sesión</span>
        <div className="grid-shell items-start">
          <div className="space-y-6 motion-fade">
            <h1 className="text-4xl md:text-5xl leading-tight display">
              Centro Fisio, la plataforma clínica para controlar dolor y adherencia entre sesiones.
            </h1>
            <p className="text-lg text-[color:var(--color-slate)] max-w-xl">
              Un MVP enfocado en datos accionables: registros de dolor event-based, planes prescritos y sesiones estandarizadas.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/login" className="button-primary">Iniciar sesión</Link>
              <Link href="/profesional" className="button-outline">Panel profesional</Link>
              <Link href="/paciente" className="button-outline">PWA paciente</Link>
            </div>
          </div>
          <div className="glass-card p-6 space-y-4 motion-fade delay-1">
            <div className="flex items-center justify-between">
              <span className="action-pill">Resumen clínico</span>
              <span className="small">Últimos 7 días</span>
            </div>
            <div className="surface">
              <p className="card-title">Paciente: Ana López</p>
              <p className="small">Dolor promedio 4/10 · Picos 8/10</p>
            </div>
            <div className="surface">
              <p className="card-title">Adherencia</p>
              <p className="small">62% · 5 ejercicios completados</p>
            </div>
            <div className="surface">
              <p className="card-title">Próxima sesión</p>
              <p className="small">Mié 10:30 · Sala 2</p>
            </div>
          </div>
        </div>
      </header>

      <section className="section-divider" />

      <section className="grid md:grid-cols-3 gap-6">
        {highlights.map((item) => (
          <div key={item.title} className="glass-card p-5 motion-fade delay-2">
            <h3 className="text-xl mb-2 display">{item.title}</h3>
            <p className="small">{item.description}</p>
          </div>
        ))}
      </section>

      <section className="section-divider" />

      <section className="grid md:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-3">
          <h2 className="text-2xl display">Flujo profesional</h2>
          <ul className="space-y-2 text-[color:var(--color-slate)]">
            <li>1. Revisa tendencia, picos y adherencia en segundos.</li>
            <li>2. Ajusta plan con ejercicios versionados.</li>
            <li>3. Registra sesión con plantilla rápida.</li>
          </ul>
        </div>
        <div className="glass-card p-6 space-y-3">
          <h2 className="text-2xl display">Flujo paciente</h2>
          <ul className="space-y-2 text-[color:var(--color-slate)]">
            <li>1. Registra dolor en el momento exacto.</li>
            <li>2. Ejecuta ejercicios con guía clara.</li>
            <li>3. Visualiza evolución semanal sin promesas médicas.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
