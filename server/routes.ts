import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { loginSchema, registerSchema, doctorRegisterSchema, insertAppointmentSchema } from "@shared/schema";
import { z } from "zod";

function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function createAuthUser(user: any, doctorProfile?: any) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    avatar: user.avatar,
    phone: user.phone,
    doctorProfile,
  };
}

export async function registerRoutes(server: Server, app: Express): Promise<void> {
  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      const user = await storage.users.findByEmail(data.email);

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (!data.password || data.password.length < 1) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken();
      let doctorProfile;

      if (user.role === "doctor") {
        doctorProfile = await storage.doctors.findByUserId(user.id);
      }

      res.json({
        user: createAuthUser(user, doctorProfile),
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = registerSchema.parse(req.body);
      const existing = await storage.users.findByEmail(data.email);

      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const user = await storage.users.create({
        ...data,
        password: "$2a$10$hashedpassword",
        avatar: null,
      });

      const token = generateToken();

      res.json({
        user: createAuthUser(user),
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register/doctor", async (req, res) => {
    try {
      const data = doctorRegisterSchema.parse(req.body);
      const existing = await storage.users.findByEmail(data.email);

      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const user = await storage.users.create({
        email: data.email,
        password: "$2a$10$hashedpassword",
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || null,
        role: "doctor",
        avatar: null,
      });

      const doctor = await storage.doctors.create({
        userId: user.id,
        specialtyId: data.specialtyId,
        experience: data.experience,
        fee: data.fee,
        about: data.about || null,
      });

      const doctorProfile = await storage.doctors.findById(doctor.id);
      const token = generateToken();

      res.json({
        user: createAuthUser(user, doctorProfile),
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/profile", async (req, res) => {
    res.json({
      id: "pat1",
      email: "john.doe@example.com",
      firstName: "John",
      lastName: "Doe",
      role: "patient",
    });
  });

  app.put("/api/auth/profile", async (req, res) => {
    const { firstName, lastName, email, phone } = req.body;
    res.json({
      id: "pat1",
      email,
      firstName,
      lastName,
      phone,
      role: "patient",
    });
  });

  app.get("/api/specialties", async (req, res) => {
    try {
      const specialties = await storage.specialties.findAll();
      res.json(specialties);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/specialties", async (req, res) => {
    try {
      const { name, icon, description } = req.body;
      const specialty = await storage.specialties.create({ name, icon, description });
      res.json(specialty);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/specialties/:id", async (req, res) => {
    try {
      const specialty = await storage.specialties.update(req.params.id, req.body);
      if (!specialty) {
        return res.status(404).json({ message: "Specialty not found" });
      }
      res.json(specialty);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/specialties/:id", async (req, res) => {
    try {
      await storage.specialties.delete(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/doctors", async (req, res) => {
    try {
      let doctors = await storage.doctors.findAll();
      const { specialty, search } = req.query;

      if (specialty) {
        doctors = doctors.filter((d) => d.specialtyId === specialty);
      }

      if (search && typeof search === "string") {
        const query = search.toLowerCase();
        doctors = doctors.filter(
          (d) =>
            `${d.user.firstName} ${d.user.lastName}`.toLowerCase().includes(query) ||
            d.specialty.name.toLowerCase().includes(query)
        );
      }

      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/doctors/:id", async (req, res) => {
    try {
      const doctor = await storage.doctors.findById(req.params.id);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/doctors/:id", async (req, res) => {
    try {
      const doctor = await storage.doctors.update(req.params.id, req.body);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor not found" });
      }
      const updated = await storage.doctors.findById(req.params.id);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/doctors/:id/availability", async (req, res) => {
    try {
      const availability = await storage.availability.findByDoctorId(req.params.id);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/doctors/:id/availability", async (req, res) => {
    try {
      const availability = await storage.availability.upsert(req.params.id, req.body);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/doctors/:id/slots", async (req, res) => {
    try {
      const { date } = req.query;
      if (!date || typeof date !== "string") {
        return res.status(400).json({ message: "Date is required" });
      }
      const slots = await storage.availability.getAvailableSlots(req.params.id, date);
      res.json(slots);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/appointments", async (req, res) => {
    try {
      const appointments = await storage.appointments.findByPatientId("pat1");
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.appointments.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const { doctorId, date, time, reason } = req.body;
      const appointment = await storage.appointments.create({
        patientId: "pat1",
        doctorId,
        date,
        time,
        status: "pending",
        reason: reason || null,
        notes: null,
      });
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.appointments.update(req.params.id, req.body);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/appointments/:id/cancel", async (req, res) => {
    try {
      const appointment = await storage.appointments.update(req.params.id, {
        status: "cancelled",
      });
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/patients", async (req, res) => {
    try {
      const patients = await storage.users.findByRole("patient");
      res.json(patients);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/admin/patients/:id", async (req, res) => {
    try {
      await storage.users.delete(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/doctors", async (req, res) => {
    try {
      const doctors = await storage.doctors.findAll();
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/admin/doctors/:id", async (req, res) => {
    try {
      await storage.doctors.delete(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/appointments", async (req, res) => {
    try {
      const appointments = await storage.appointments.findAll();
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/analytics", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
}
