import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

import Home from "@/pages/Home";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import DoctorLogin from "@/pages/auth/DoctorLogin";
import DoctorRegister from "@/pages/auth/DoctorRegister";
import AdminLogin from "@/pages/auth/AdminLogin";
import DoctorsList from "@/pages/doctors/DoctorsList";
import DoctorDetail from "@/pages/doctors/DoctorDetail";
import Specialties from "@/pages/Specialties";
import VideoConsultation from "@/pages/VideoConsultation";
import PatientDashboard from "@/pages/patient/Dashboard";
import PatientAppointments from "@/pages/patient/Appointments";
import PatientProfile from "@/pages/patient/Profile";
import DoctorDashboard from "@/pages/doctor/Dashboard";
import DoctorAvailability from "@/pages/doctor/Availability";
import DoctorProfile from "@/pages/doctor/Profile";
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminDoctors from "@/pages/admin/Doctors";
import AdminPatients from "@/pages/admin/Patients";
import AdminSpecialties from "@/pages/admin/Specialties";
import AdminAppointments from "@/pages/admin/Appointments";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/doctor/login" component={DoctorLogin} />
      <Route path="/doctor/register" component={DoctorRegister} />
      <Route path="/admin/login" component={AdminLogin} />
      
      <Route path="/doctors" component={DoctorsList} />
      <Route path="/doctors/:id" component={DoctorDetail} />
      <Route path="/specialties" component={Specialties} />
      
      <Route path="/video/:id" component={VideoConsultation} />
      
      <Route path="/patient/dashboard" component={PatientDashboard} />
      <Route path="/patient/appointments" component={PatientAppointments} />
      <Route path="/patient/profile" component={PatientProfile} />
      
      <Route path="/doctor/dashboard" component={DoctorDashboard} />
      <Route path="/doctor/availability" component={DoctorAvailability} />
      <Route path="/doctor/profile" component={DoctorProfile} />
      
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/doctors" component={AdminDoctors} />
      <Route path="/admin/patients" component={AdminPatients} />
      <Route path="/admin/specialties" component={AdminSpecialties} />
      <Route path="/admin/appointments" component={AdminAppointments} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <div className="flex min-h-screen flex-col">
              <Navbar />
              <main className="flex-1">
                <Router />
              </main>
              <Footer />
            </div>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
