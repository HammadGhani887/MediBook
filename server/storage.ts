import type {
  User,
  InsertUser,
  Specialty,
  InsertSpecialty,
  Doctor,
  InsertDoctor,
  Availability,
  InsertAvailability,
  Appointment,
  InsertAppointment,
  DoctorWithDetails,
  AppointmentWithDetails,
  AuthUser,
} from "@shared/schema";

export interface IStorage {
  users: {
    findById(id: string): Promise<User | undefined>;
    findByEmail(email: string): Promise<User | undefined>;
    findByRole(role: string): Promise<User[]>;
    create(data: InsertUser): Promise<User>;
    update(id: string, data: Partial<User>): Promise<User | undefined>;
    delete(id: string): Promise<boolean>;
  };
  specialties: {
    findAll(): Promise<Specialty[]>;
    findById(id: string): Promise<Specialty | undefined>;
    create(data: InsertSpecialty): Promise<Specialty>;
    update(id: string, data: Partial<Specialty>): Promise<Specialty | undefined>;
    delete(id: string): Promise<boolean>;
  };
  doctors: {
    findAll(): Promise<DoctorWithDetails[]>;
    findById(id: string): Promise<DoctorWithDetails | undefined>;
    findByUserId(userId: string): Promise<DoctorWithDetails | undefined>;
    create(data: InsertDoctor): Promise<Doctor>;
    update(id: string, data: Partial<Doctor>): Promise<Doctor | undefined>;
    delete(id: string): Promise<boolean>;
  };
  availability: {
    findByDoctorId(doctorId: string): Promise<Availability[]>;
    upsert(doctorId: string, data: Availability[]): Promise<Availability[]>;
    getAvailableSlots(doctorId: string, date: string): Promise<string[]>;
  };
  appointments: {
    findAll(): Promise<AppointmentWithDetails[]>;
    findById(id: string): Promise<AppointmentWithDetails | undefined>;
    findByPatientId(patientId: string): Promise<AppointmentWithDetails[]>;
    findByDoctorId(doctorId: string): Promise<AppointmentWithDetails[]>;
    create(data: InsertAppointment): Promise<AppointmentWithDetails>;
    update(id: string, data: Partial<Appointment>): Promise<AppointmentWithDetails | undefined>;
    delete(id: string): Promise<boolean>;
  };
  getAnalytics(): Promise<{
    totalDoctors: number;
    totalPatients: number;
    totalAppointments: number;
    pendingAppointments: number;
    completedAppointments: number;
    revenueThisMonth: number;
  }>;
}

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

class MemStorage implements IStorage {
  private usersData: Map<string, User> = new Map();
  private specialtiesData: Map<string, Specialty> = new Map();
  private doctorsData: Map<string, Doctor> = new Map();
  private availabilityData: Map<string, Availability[]> = new Map();
  private appointmentsData: Map<string, Appointment> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    const specialties: Specialty[] = [
      { id: "sp1", name: "Cardiology", icon: "heart", description: "Heart and cardiovascular system specialists" },
      { id: "sp2", name: "Neurology", icon: "brain", description: "Brain and nervous system specialists" },
      { id: "sp3", name: "Orthopedics", icon: "bone", description: "Bone and muscle specialists" },
      { id: "sp4", name: "Ophthalmology", icon: "eye", description: "Eye care specialists" },
      { id: "sp5", name: "Pediatrics", icon: "baby", description: "Child healthcare specialists" },
      { id: "sp6", name: "General Practice", icon: "stethoscope", description: "Primary care physicians" },
      { id: "sp7", name: "Internal Medicine", icon: "activity", description: "Adult disease specialists" },
      { id: "sp8", name: "Dermatology", icon: "pill", description: "Skin care specialists" },
    ];
    specialties.forEach((s) => this.specialtiesData.set(s.id, s));

    const adminUser: User = {
      id: "admin1",
      email: "admin@medibook.com",
      password: "$2a$10$hashedpassword",
      firstName: "Admin",
      lastName: "User",
      phone: "+1234567890",
      role: "admin",
      avatar: null,
      createdAt: new Date(),
    };
    this.usersData.set(adminUser.id, adminUser);

    const doctorUsers: User[] = [
      {
        id: "doc1",
        email: "sarah.wilson@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "Sarah",
        lastName: "Wilson",
        phone: "+1234567891",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "doc2",
        email: "james.chen@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "James",
        lastName: "Chen",
        phone: "+1234567892",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "doc3",
        email: "maria.rodriguez@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "Maria",
        lastName: "Rodriguez",
        phone: "+1234567893",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "doc4",
        email: "david.kim@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "David",
        lastName: "Kim",
        phone: "+1234567894",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "doc5",
        email: "emily.thompson@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "Emily",
        lastName: "Thompson",
        phone: "+1234567895",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "doc6",
        email: "michael.patel@medibook.com",
        password: "$2a$10$hashedpassword",
        firstName: "Michael",
        lastName: "Patel",
        phone: "+1234567896",
        role: "doctor",
        avatar: null,
        createdAt: new Date(),
      },
    ];
    doctorUsers.forEach((u) => this.usersData.set(u.id, u));

    const doctors: Doctor[] = [
      { id: "dr1", userId: "doc1", specialtyId: "sp1", experience: 15, fee: "150.00", about: "Board-certified cardiologist with 15 years of experience in treating heart conditions. Specialized in preventive cardiology and heart failure management.", rating: "4.9", reviewCount: 127, isAvailable: true },
      { id: "dr2", userId: "doc2", specialtyId: "sp2", experience: 12, fee: "175.00", about: "Experienced neurologist specializing in headaches, epilepsy, and movement disorders. Published researcher in neurological conditions.", rating: "4.8", reviewCount: 98, isAvailable: true },
      { id: "dr3", userId: "doc3", specialtyId: "sp5", experience: 10, fee: "120.00", about: "Compassionate pediatrician dedicated to providing comprehensive care for children from infancy through adolescence.", rating: "4.9", reviewCount: 156, isAvailable: true },
      { id: "dr4", userId: "doc4", specialtyId: "sp3", experience: 18, fee: "200.00", about: "Orthopedic surgeon specializing in sports medicine and joint replacement. Former team physician for professional athletes.", rating: "4.7", reviewCount: 89, isAvailable: true },
      { id: "dr5", userId: "doc5", specialtyId: "sp4", experience: 8, fee: "140.00", about: "Ophthalmologist specializing in cataract surgery and LASIK procedures. Uses the latest technology for eye care.", rating: "4.8", reviewCount: 72, isAvailable: true },
      { id: "dr6", userId: "doc6", specialtyId: "sp6", experience: 20, fee: "100.00", about: "Family medicine physician providing comprehensive primary care for patients of all ages. Focuses on preventive medicine.", rating: "4.9", reviewCount: 203, isAvailable: true },
    ];
    doctors.forEach((d) => this.doctorsData.set(d.id, d));

    doctors.forEach((d) => {
      const defaultAvailability: Availability[] = [
        { id: `${d.id}-1`, doctorId: d.id, dayOfWeek: 1, startTime: "09:00", endTime: "17:00", isActive: true },
        { id: `${d.id}-2`, doctorId: d.id, dayOfWeek: 2, startTime: "09:00", endTime: "17:00", isActive: true },
        { id: `${d.id}-3`, doctorId: d.id, dayOfWeek: 3, startTime: "09:00", endTime: "17:00", isActive: true },
        { id: `${d.id}-4`, doctorId: d.id, dayOfWeek: 4, startTime: "09:00", endTime: "17:00", isActive: true },
        { id: `${d.id}-5`, doctorId: d.id, dayOfWeek: 5, startTime: "09:00", endTime: "17:00", isActive: true },
      ];
      this.availabilityData.set(d.id, defaultAvailability);
    });

    const patientUsers: User[] = [
      {
        id: "pat1",
        email: "john.doe@example.com",
        password: "$2a$10$hashedpassword",
        firstName: "John",
        lastName: "Doe",
        phone: "+1234567897",
        role: "patient",
        avatar: null,
        createdAt: new Date(),
      },
      {
        id: "pat2",
        email: "jane.smith@example.com",
        password: "$2a$10$hashedpassword",
        firstName: "Jane",
        lastName: "Smith",
        phone: "+1234567898",
        role: "patient",
        avatar: null,
        createdAt: new Date(),
      },
    ];
    patientUsers.forEach((u) => this.usersData.set(u.id, u));

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const appointments: Appointment[] = [
      {
        id: "apt1",
        patientId: "pat1",
        doctorId: "dr1",
        date: tomorrow.toISOString().split("T")[0],
        time: "10:00",
        status: "confirmed",
        reason: "Annual heart checkup",
        notes: null,
        createdAt: new Date(),
      },
      {
        id: "apt2",
        patientId: "pat2",
        doctorId: "dr3",
        date: nextWeek.toISOString().split("T")[0],
        time: "14:00",
        status: "pending",
        reason: "Child vaccination",
        notes: null,
        createdAt: new Date(),
      },
    ];
    appointments.forEach((a) => this.appointmentsData.set(a.id, a));
  }

  private getDoctorWithDetails(doctor: Doctor): DoctorWithDetails {
    const user = this.usersData.get(doctor.userId);
    const specialty = this.specialtiesData.get(doctor.specialtyId);
    if (!user || !specialty) throw new Error("Doctor data incomplete");

    return {
      ...doctor,
      user,
      specialty,
    };
  }

  private getAppointmentWithDetails(apt: Appointment): AppointmentWithDetails {
    const patient = this.usersData.get(apt.patientId);
    const doctor = this.doctorsData.get(apt.doctorId);
    if (!patient || !doctor) throw new Error("Appointment data incomplete");

    return {
      ...apt,
      patient,
      doctor: this.getDoctorWithDetails(doctor),
    };
  }

  users = {
    findById: async (id: string): Promise<User | undefined> => {
      return this.usersData.get(id);
    },
    findByEmail: async (email: string): Promise<User | undefined> => {
      return Array.from(this.usersData.values()).find((u) => u.email === email);
    },
    findByRole: async (role: string): Promise<User[]> => {
      return Array.from(this.usersData.values()).filter((u) => u.role === role);
    },
    create: async (data: InsertUser): Promise<User> => {
      const id = generateId();
      const user: User = {
        id,
        ...data,
        createdAt: new Date(),
      };
      this.usersData.set(id, user);
      return user;
    },
    update: async (id: string, data: Partial<User>): Promise<User | undefined> => {
      const user = this.usersData.get(id);
      if (!user) return undefined;
      const updated = { ...user, ...data };
      this.usersData.set(id, updated);
      return updated;
    },
    delete: async (id: string): Promise<boolean> => {
      return this.usersData.delete(id);
    },
  };

  specialties = {
    findAll: async (): Promise<Specialty[]> => {
      return Array.from(this.specialtiesData.values());
    },
    findById: async (id: string): Promise<Specialty | undefined> => {
      return this.specialtiesData.get(id);
    },
    create: async (data: InsertSpecialty): Promise<Specialty> => {
      const id = generateId();
      const specialty: Specialty = { id, ...data };
      this.specialtiesData.set(id, specialty);
      return specialty;
    },
    update: async (id: string, data: Partial<Specialty>): Promise<Specialty | undefined> => {
      const specialty = this.specialtiesData.get(id);
      if (!specialty) return undefined;
      const updated = { ...specialty, ...data };
      this.specialtiesData.set(id, updated);
      return updated;
    },
    delete: async (id: string): Promise<boolean> => {
      return this.specialtiesData.delete(id);
    },
  };

  doctors = {
    findAll: async (): Promise<DoctorWithDetails[]> => {
      return Array.from(this.doctorsData.values()).map((d) =>
        this.getDoctorWithDetails(d)
      );
    },
    findById: async (id: string): Promise<DoctorWithDetails | undefined> => {
      const doctor = this.doctorsData.get(id);
      if (!doctor) return undefined;
      return this.getDoctorWithDetails(doctor);
    },
    findByUserId: async (userId: string): Promise<DoctorWithDetails | undefined> => {
      const doctor = Array.from(this.doctorsData.values()).find(
        (d) => d.userId === userId
      );
      if (!doctor) return undefined;
      return this.getDoctorWithDetails(doctor);
    },
    create: async (data: InsertDoctor): Promise<Doctor> => {
      const id = generateId();
      const doctor: Doctor = {
        id,
        ...data,
        rating: "0",
        reviewCount: 0,
        isAvailable: true,
      };
      this.doctorsData.set(id, doctor);
      return doctor;
    },
    update: async (id: string, data: Partial<Doctor>): Promise<Doctor | undefined> => {
      const doctor = this.doctorsData.get(id);
      if (!doctor) return undefined;
      const updated = { ...doctor, ...data };
      this.doctorsData.set(id, updated);
      return updated;
    },
    delete: async (id: string): Promise<boolean> => {
      const doctor = this.doctorsData.get(id);
      if (doctor) {
        this.usersData.delete(doctor.userId);
      }
      return this.doctorsData.delete(id);
    },
  };

  availability = {
    findByDoctorId: async (doctorId: string): Promise<Availability[]> => {
      return this.availabilityData.get(doctorId) || [];
    },
    upsert: async (doctorId: string, data: Availability[]): Promise<Availability[]> => {
      this.availabilityData.set(doctorId, data);
      return data;
    },
    getAvailableSlots: async (doctorId: string, date: string): Promise<string[]> => {
      const availability = this.availabilityData.get(doctorId) || [];
      const dateObj = new Date(date);
      const dayOfWeek = dateObj.getDay();

      const dayAvailability = availability.find(
        (a) => a.dayOfWeek === dayOfWeek && a.isActive
      );

      if (!dayAvailability) return [];

      const slots: string[] = [];
      const startHour = parseInt(dayAvailability.startTime.split(":")[0]);
      const endHour = parseInt(dayAvailability.endTime.split(":")[0]);

      for (let hour = startHour; hour < endHour; hour++) {
        slots.push(`${hour.toString().padStart(2, "0")}:00`);
        slots.push(`${hour.toString().padStart(2, "0")}:30`);
      }

      const bookedSlots = Array.from(this.appointmentsData.values())
        .filter(
          (a) =>
            a.doctorId === doctorId &&
            a.date === date &&
            a.status !== "cancelled" &&
            a.status !== "rejected"
        )
        .map((a) => a.time);

      return slots.filter((s) => !bookedSlots.includes(s));
    },
  };

  appointments = {
    findAll: async (): Promise<AppointmentWithDetails[]> => {
      return Array.from(this.appointmentsData.values())
        .map((a) => this.getAppointmentWithDetails(a))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    findById: async (id: string): Promise<AppointmentWithDetails | undefined> => {
      const apt = this.appointmentsData.get(id);
      if (!apt) return undefined;
      return this.getAppointmentWithDetails(apt);
    },
    findByPatientId: async (patientId: string): Promise<AppointmentWithDetails[]> => {
      return Array.from(this.appointmentsData.values())
        .filter((a) => a.patientId === patientId)
        .map((a) => this.getAppointmentWithDetails(a))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    findByDoctorId: async (doctorId: string): Promise<AppointmentWithDetails[]> => {
      return Array.from(this.appointmentsData.values())
        .filter((a) => a.doctorId === doctorId)
        .map((a) => this.getAppointmentWithDetails(a))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    },
    create: async (data: InsertAppointment): Promise<AppointmentWithDetails> => {
      const id = generateId();
      const apt: Appointment = {
        id,
        ...data,
        createdAt: new Date(),
      };
      this.appointmentsData.set(id, apt);
      return this.getAppointmentWithDetails(apt);
    },
    update: async (id: string, data: Partial<Appointment>): Promise<AppointmentWithDetails | undefined> => {
      const apt = this.appointmentsData.get(id);
      if (!apt) return undefined;
      const updated = { ...apt, ...data };
      this.appointmentsData.set(id, updated);
      return this.getAppointmentWithDetails(updated);
    },
    delete: async (id: string): Promise<boolean> => {
      return this.appointmentsData.delete(id);
    },
  };

  async getAnalytics() {
    const doctors = Array.from(this.doctorsData.values());
    const patients = Array.from(this.usersData.values()).filter(
      (u) => u.role === "patient"
    );
    const appointments = Array.from(this.appointmentsData.values());

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const completedThisMonth = appointments.filter(
      (a) =>
        a.status === "completed" && new Date(a.createdAt!) >= startOfMonth
    );

    let revenue = 0;
    completedThisMonth.forEach((apt) => {
      const doctor = this.doctorsData.get(apt.doctorId);
      if (doctor) {
        revenue += parseFloat(doctor.fee as string);
      }
    });

    return {
      totalDoctors: doctors.length,
      totalPatients: patients.length,
      totalAppointments: appointments.length,
      pendingAppointments: appointments.filter((a) => a.status === "pending")
        .length,
      completedAppointments: appointments.filter((a) => a.status === "completed")
        .length,
      revenueThisMonth: revenue,
    };
  }
}

export const storage = new MemStorage();
