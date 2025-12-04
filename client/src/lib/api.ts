import type {
  AuthUser,
  LoginInput,
  RegisterInput,
  DoctorRegisterInput,
  DoctorWithDetails,
  Specialty,
  AppointmentWithDetails,
  Availability,
  User,
} from "@shared/schema";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private getToken(): string | null {
    return localStorage.getItem("token");
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || "An error occurred");
    }

    return response.json();
  }

  async login(data: LoginInput): Promise<{ user: AuthUser; token: string }> {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async register(data: RegisterInput): Promise<{ user: AuthUser; token: string }> {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async registerDoctor(data: DoctorRegisterInput): Promise<{ user: AuthUser; token: string }> {
    return this.request("/auth/register/doctor", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getProfile(): Promise<AuthUser> {
    return this.request("/auth/profile");
  }

  async updateProfile(data: Partial<User>): Promise<AuthUser> {
    return this.request("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getSpecialties(): Promise<Specialty[]> {
    return this.request("/specialties");
  }

  async createSpecialty(data: Omit<Specialty, "id">): Promise<Specialty> {
    return this.request("/specialties", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateSpecialty(id: string, data: Partial<Specialty>): Promise<Specialty> {
    return this.request(`/specialties/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteSpecialty(id: string): Promise<void> {
    return this.request(`/specialties/${id}`, {
      method: "DELETE",
    });
  }

  async getDoctors(params?: {
    specialty?: string;
    search?: string;
  }): Promise<DoctorWithDetails[]> {
    const searchParams = new URLSearchParams();
    if (params?.specialty) searchParams.set("specialty", params.specialty);
    if (params?.search) searchParams.set("search", params.search);
    const query = searchParams.toString();
    return this.request(`/doctors${query ? `?${query}` : ""}`);
  }

  async getDoctor(id: string): Promise<DoctorWithDetails> {
    return this.request(`/doctors/${id}`);
  }

  async getDoctorAvailability(doctorId: string): Promise<Availability[]> {
    return this.request(`/doctors/${doctorId}/availability`);
  }

  async updateDoctorAvailability(
    doctorId: string,
    data: Availability[]
  ): Promise<Availability[]> {
    return this.request(`/doctors/${doctorId}/availability`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async updateDoctorProfile(
    doctorId: string,
    data: Partial<DoctorWithDetails>
  ): Promise<DoctorWithDetails> {
    return this.request(`/doctors/${doctorId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getAvailableSlots(
    doctorId: string,
    date: string
  ): Promise<string[]> {
    return this.request(`/doctors/${doctorId}/slots?date=${date}`);
  }

  async getAppointments(params?: {
    status?: string;
    date?: string;
  }): Promise<AppointmentWithDetails[]> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.date) searchParams.set("date", params.date);
    const query = searchParams.toString();
    return this.request(`/appointments${query ? `?${query}` : ""}`);
  }

  async getAppointment(id: string): Promise<AppointmentWithDetails> {
    return this.request(`/appointments/${id}`);
  }

  async createAppointment(data: {
    doctorId: string;
    date: string;
    time: string;
    reason?: string;
  }): Promise<AppointmentWithDetails> {
    return this.request("/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateAppointment(
    id: string,
    data: { status?: string; date?: string; time?: string; notes?: string }
  ): Promise<AppointmentWithDetails> {
    return this.request(`/appointments/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async cancelAppointment(id: string): Promise<void> {
    return this.request(`/appointments/${id}/cancel`, {
      method: "POST",
    });
  }

  async getPatients(): Promise<User[]> {
    return this.request("/admin/patients");
  }

  async getAllDoctors(): Promise<DoctorWithDetails[]> {
    return this.request("/admin/doctors");
  }

  async deleteDoctor(id: string): Promise<void> {
    return this.request(`/admin/doctors/${id}`, {
      method: "DELETE",
    });
  }

  async deletePatient(id: string): Promise<void> {
    return this.request(`/admin/patients/${id}`, {
      method: "DELETE",
    });
  }

  async getAllAppointments(): Promise<AppointmentWithDetails[]> {
    return this.request("/admin/appointments");
  }

  async getAnalytics(): Promise<{
    totalDoctors: number;
    totalPatients: number;
    totalAppointments: number;
    pendingAppointments: number;
    completedAppointments: number;
    revenueThisMonth: number;
  }> {
    return this.request("/admin/analytics");
  }
}

export const api = new ApiClient(API_BASE_URL);
