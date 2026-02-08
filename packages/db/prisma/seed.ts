import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function ensureRole(key: string, name: string) {
  return prisma.role.upsert({
    where: { key: key as any },
    update: { name },
    create: { key: key as any, name }
  });
}

async function ensureUserRole(userId: string, roleKey: string) {
  const role = await prisma.role.findUnique({ where: { key: roleKey as any } });
  if (!role) return;
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId,
        roleId: role.id
      }
    },
    update: {},
    create: { userId, roleId: role.id }
  });
}

async function main() {
  const clinic = await prisma.clinic.upsert({
    where: { name: "Centro Fisio" },
    update: {},
    create: { name: "Centro Fisio" }
  });

  await ensureRole("PATIENT", "Paciente");
  await ensureRole("PHYSIOTHERAPIST", "Fisioterapeuta");
  await ensureRole("PHYSIATRIST", "Fisiatra");
  await ensureRole("RECEPTION", "Recepción");
  await ensureRole("CLINICAL_DIRECTOR", "Director clínico");
  await ensureRole("SUPERADMIN", "Superadmin");

  const adminEmail = "admin@fisio.local";
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminPassword, clinicId: clinic.id },
    create: {
      clinicId: clinic.id,
      email: adminEmail,
      passwordHash: adminPassword
    }
  });
  await ensureUserRole(adminUser.id, "SUPERADMIN");

  const physioEmail = "fisio@fisio.local";
  const physioPassword = await bcrypt.hash("Fisio123!", 10);
  const physioUser = await prisma.user.upsert({
    where: { email: physioEmail },
    update: { passwordHash: physioPassword, clinicId: clinic.id },
    create: {
      clinicId: clinic.id,
      email: physioEmail,
      passwordHash: physioPassword
    }
  });
  await ensureUserRole(physioUser.id, "PHYSIOTHERAPIST");

  const provider = await prisma.provider.upsert({
    where: { userId: physioUser.id },
    update: { clinicId: clinic.id, type: "PHYSIOTHERAPIST", title: "Fisioterapeuta" },
    create: {
      clinicId: clinic.id,
      userId: physioUser.id,
      type: "PHYSIOTHERAPIST",
      title: "Fisioterapeuta"
    }
  });

  const patientEmail = "paciente@fisio.local";
  const patientPassword = await bcrypt.hash("Paciente123!", 10);
  const patientUser = await prisma.user.upsert({
    where: { email: patientEmail },
    update: { passwordHash: patientPassword, clinicId: clinic.id },
    create: {
      clinicId: clinic.id,
      email: patientEmail,
      passwordHash: patientPassword
    }
  });
  await ensureUserRole(patientUser.id, "PATIENT");

  const patient = await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {
      clinicId: clinic.id,
      firstName: "Ana",
      lastName: "López",
      phone: "+54 11 5555-0001"
    },
    create: {
      clinicId: clinic.id,
      userId: patientUser.id,
      firstName: "Ana",
      lastName: "López",
      phone: "+54 11 5555-0001"
    }
  });

  await prisma.patientProviderAssignment.upsert({
    where: {
      patientId_providerId: {
        patientId: patient.id,
        providerId: provider.id
      }
    },
    update: {},
    create: { patientId: patient.id, providerId: provider.id }
  });

  const exerciseTemplates = [
    {
      name: "Movilidad cervical",
      description: "Rotaciones suaves para cuello",
      videoUrl: "https://example.com/video/cervical",
      keyPoints: "Movimientos lentos, respirar profundo",
      commonErrors: "Forzar rango, velocidad alta",
      tags: ["cervical", "movilidad", "fase-1"]
    },
    {
      name: "Puente lumbar",
      description: "Activación de glúteos y core",
      videoUrl: "https://example.com/video/puente",
      keyPoints: "Activar abdomen, subir en bloque",
      commonErrors: "Hiperextender la espalda",
      tags: ["lumbar", "fuerza", "fase-2"]
    },
    {
      name: "Estiramiento isquiotibial",
      description: "Estiramiento en supino",
      videoUrl: "https://example.com/video/isquio",
      keyPoints: "Rodilla semiflexionada",
      commonErrors: "Dolor agudo o rebote",
      tags: ["pierna", "movilidad", "fase-1"]
    }
  ];

  const exercises = [] as { id: string; name: string }[];
  for (const exercise of exerciseTemplates) {
    const existing = await prisma.exercise.findFirst({
      where: { clinicId: clinic.id, name: exercise.name }
    });
    if (existing) {
      exercises.push(existing);
      continue;
    }
    const created = await prisma.exercise.create({
      data: { clinicId: clinic.id, ...exercise }
    });
    exercises.push(created);
  }

  const activePlan = await prisma.exercisePlan.findFirst({
    where: { patientId: patient.id, status: "ACTIVE" }
  });

  if (!activePlan) {
    await prisma.exercisePlan.create({
      data: {
        clinicId: clinic.id,
        patientId: patient.id,
        providerId: provider.id,
        title: "Plan inicial lumbar",
        goal: "Reducir dolor y mejorar movilidad",
        startDate: new Date(),
        items: {
          create: exercises.slice(0, 2).map((exercise) => ({
            exerciseId: exercise.id,
            dose: { series: 3, reps: 12, frecuencia: "diario" },
            snapshotName: exercise.name,
            snapshotVideoUrl: exerciseTemplates.find((e) => e.name === exercise.name)!.videoUrl,
            snapshotKeyPoints: exerciseTemplates.find((e) => e.name === exercise.name)!.keyPoints,
            snapshotCommonErrors: exerciseTemplates.find((e) => e.name === exercise.name)!.commonErrors
          }))
        }
      }
    });
  }

  const painEvents = await prisma.painEvent.findMany({ where: { patientId: patient.id } });
  if (painEvents.length === 0) {
    await prisma.painEvent.create({
      data: {
        patientId: patient.id,
        createdById: patientUser.id,
        occurredAt: new Date(),
        location: "Zona lumbar",
        intensity: 5
      }
    });
  }

  const appt = await prisma.appointment.findFirst({ where: { patientId: patient.id } });
  if (!appt) {
    await prisma.appointment.create({
      data: {
        clinicId: clinic.id,
        patientId: patient.id,
        providerId: provider.id,
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        status: "CONFIRMED",
        notes: "Sesión de seguimiento"
      }
    });
  }

  console.log("Seed complete", {
    clinicId: clinic.id,
    adminEmail,
    physioEmail,
    patientEmail,
    providerId: provider.id,
    patientId: patient.id
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
