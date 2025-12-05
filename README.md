# MediBook - Online Doctor Appointment Booking System

## Overview

MediBook is a comprehensive healthcare appointment booking platform that connects patients with doctors. The application features role-based access for patients, doctors, and administrators, enabling appointment scheduling, availability management, and healthcare service delivery through an intuitive web interface.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server with HMR support
- Wouter for client-side routing (lightweight React Router alternative)
- TailwindCSS for utility-first styling with custom design system

**UI Component System**
- shadcn/ui components built on Radix UI primitives for accessible, composable UI elements
- Custom design system with "new-york" style variant
- Theme support (light/dark mode) with system preference detection
- Responsive design with mobile-first approach following healthcare platform conventions (inspired by Zocdoc, Doctolib)

**State Management**
- React Context API for global state (Auth and Theme contexts)
- TanStack Query (React Query) for server state management and caching
- Local state with React hooks for component-level state

**Authentication Flow**
- JWT-based authentication stored in localStorage
- Role-based access control (patient, doctor, admin)
- Protected routes with automatic redirection based on authentication status and user role
- Separate login flows for patients, doctors, and administrators

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for API endpoints
- HTTP server wrapping Express for WebSocket support capability
- Custom middleware for request logging, JSON parsing, and static file serving

**API Design**
- RESTful API structure under `/api` prefix
- Token-based authentication with simple token generation
- Role-specific endpoints for patient, doctor, and admin operations
- CRUD operations for users, doctors, specialties, appointments, and availability

**Database & ORM**
- Drizzle ORM for type-safe database interactions
- PostgreSQL as the primary database (configured via Drizzle Kit)
- Schema-first approach with shared type definitions between client and server

**Data Models**
- **Users**: Core user entity with role differentiation (patient/doctor/admin)
- **Doctors**: Extended profile for medical professionals with specialty, experience, fees, ratings
- **Specialties**: Medical specialty categories with icons and descriptions
- **Appointments**: Booking records linking patients and doctors with status tracking
- **Availability**: Doctor scheduling with day-of-week and time slot management

### Project Structure

**Monorepo Layout**
- `/client`: Frontend React application with Vite
- `/server`: Express backend with API routes and business logic
- `/shared`: Common TypeScript types and schemas (Zod validation schemas)
- `/migrations`: Database migration files (Drizzle Kit)

**Code Organization**
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)
- Separation of concerns with dedicated folders for components, pages, hooks, contexts
- Reusable UI components in `/client/src/components/ui`
- Feature-specific components and pages organized by domain (auth, patient, doctor, admin)

### Design System

**Typography & Spacing**
- Inter/DM Sans font family from Google Fonts
- Tailwind spacing primitives (multiples of 4px)
- Responsive text sizing with semantic hierarchy

**Color System**
- CSS custom properties for theme variables with HSL format
- Support for light and dark modes
- Semantic color tokens (primary, secondary, muted, destructive, accent)
- Healthcare-appropriate color palette emphasizing trust and professionalism

**Component Patterns**
- Shadcn component library with custom variant system
- Hover and active state elevations for interactive elements
- Consistent border radius and shadow tokens
- Card-based layouts for content organization

### Key Features by Role

**Patient Features**
- Browse and search doctors by specialty
- View doctor profiles with ratings, experience, and fees
- Book appointments with date and time slot selection
- Manage appointments (view, reschedule, cancel)
- Video consultation interface

**Doctor Features**
- Dashboard with today's appointments
- Approve/reject appointment requests
- Manage weekly availability schedules
- Profile management
- Patient interaction through appointments

**Admin Features**
- Comprehensive dashboards for system overview
- Manage doctors (CRUD operations)
- Manage patients and user accounts
- Manage medical specialties
- Oversee all appointments across the platform

## External Dependencies

### Frontend Libraries
- **@radix-ui/***: Headless UI primitives for accessible components (dialogs, dropdowns, popovers, etc.)
- **@tanstack/react-query**: Server state management and data fetching
- **wouter**: Lightweight routing library
- **react-hook-form** with **@hookform/resolvers**: Form management with validation
- **zod**: Schema validation for forms and data
- **date-fns**: Date manipulation and formatting
- **embla-carousel-react**: Carousel/slider component
- **class-variance-authority** & **clsx**: Utility for conditional CSS classes
- **lucide-react**: Icon library

### Backend Libraries
- **express**: Web framework for Node.js
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-zod**: Integration between Drizzle and Zod for validation
- **connect-pg-simple**: PostgreSQL session store for Express
- **pg**: PostgreSQL client for Node.js

### Development Tools
- **TypeScript**: Type safety across the entire stack
- **Vite**: Fast build tool and dev server with HMR
- **tsx**: TypeScript execution for Node.js
- **esbuild**: JavaScript bundler for production builds
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS & Autoprefixer**: CSS processing

### Database
- **PostgreSQL**: Primary relational database
- Connection configured via `DATABASE_URL` environment variable
- Migrations managed through Drizzle Kit

### Build & Deployment
- Custom build script using esbuild for server bundling
- Vite for client-side bundling
- Dependency allowlist for server-side bundling to optimize cold start times
- Static file serving in production mode