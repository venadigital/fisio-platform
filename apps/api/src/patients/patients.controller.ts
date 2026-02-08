import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
  Res,
  StreamableFile,
  NotFoundException
} from "@nestjs/common";
import { Response } from "express";
import PDFDocument from "pdfkit";
import { PatientsService } from "./patients.service";
import { CreatePatientDto } from "./dto/create-patient.dto";
import { CreatePainEventDto } from "./dto/create-pain-event.dto";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { RoleKey } from "@fisio/shared";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types";
import { PrismaService } from "../prisma/prisma.service";

@Controller("patients")
@UseGuards(AuthGuard, RolesGuard)
export class PatientsController {
  constructor(private patientsService: PatientsService, private prisma: PrismaService) {}

  @Get()
  async list(@CurrentUser() user: RequestUser) {
    return this.patientsService.listPatients(user);
  }

  @Post()
  @Roles(RoleKey.RECEPTION, RoleKey.CLINICAL_DIRECTOR, RoleKey.SUPERADMIN)
  async create(@CurrentUser() user: RequestUser, @Body() body: CreatePatientDto) {
    return this.patientsService.createPatient(user, body);
  }

  @Get(":id")
  async get(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.patientsService.getPatient(user, id);
  }

  @Get(":id/pain-events")
  async listPainEvents(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.patientsService.listPainEvents(user, id);
  }

  @Post(":id/pain-events")
  async createPainEvent(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() body: CreatePainEventDto
  ) {
    return this.patientsService.createPainEvent(user, id, body);
  }

  @Get(":id/export")
  async exportPdf(@CurrentUser() user: RequestUser, @Param("id") id: string, @Res({ passthrough: true }) res: Response) {
    await this.patientsService.assertPatientAccess(user, id, true);

    const patient = await this.prisma.patient.findUnique({
      where: { id },
      include: {
        painEvents: { orderBy: { occurredAt: "desc" }, take: 10 },
        plans: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { items: true }
        }
      }
    });

    if (!patient) {
      throw new NotFoundException("Paciente no encontrado");
    }

    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    const bufferPromise = new Promise<Buffer>((resolve, reject) => {
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);
    });

    doc.fontSize(18).text("Resumen clínico", { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Paciente: ${patient.firstName} ${patient.lastName}`);
    if (patient.birthDate) {
      doc.text(`Fecha de nacimiento: ${patient.birthDate.toISOString().split("T")[0]}`);
    }
    if (patient.phone) {
      doc.text(`Teléfono: ${patient.phone}`);
    }

    doc.moveDown();
    doc.fontSize(14).text("Eventos de dolor recientes", { underline: true });
    doc.moveDown(0.5);

    if (patient.painEvents.length === 0) {
      doc.fontSize(11).text("Sin registros recientes.");
    } else {
      patient.painEvents.forEach((event) => {
        doc.fontSize(11).text(
          `${event.occurredAt.toISOString().split("T")[0]} - ${event.location} - Intensidad ${event.intensity}`
        );
      });
    }

    doc.moveDown();
    doc.fontSize(14).text("Plan de ejercicios activo", { underline: true });
    doc.moveDown(0.5);

    const plan = patient.plans[0];
    if (!plan) {
      doc.fontSize(11).text("Sin plan activo.");
    } else {
      doc.fontSize(12).text(plan.title);
      if (plan.goal) doc.fontSize(11).text(`Objetivo: ${plan.goal}`);
      doc.moveDown(0.5);
      plan.items.forEach((item) => {
        doc.fontSize(11).text(`- ${item.snapshotName}`);
      });
    }

    doc.end();
    const buffer = await bufferPromise;

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=patient-${id}.pdf`
    });

    return new StreamableFile(buffer);
  }
}
