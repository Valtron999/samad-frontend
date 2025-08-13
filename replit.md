# Overview

This is a full-stack music artist website for "Samad Music" featuring a React frontend with TypeScript and an Express.js backend. The application serves as a comprehensive platform for a rising music artist to showcase their work, sell merchandise, manage events, and engage with fans. It includes music streaming integration, event ticketing with payment processing, merchandise sales, and an image gallery.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React 18 using TypeScript and follows a component-based architecture:

- **UI Framework**: Uses Radix UI primitives with shadcn/ui component library for consistent, accessible components
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting a dark music-focused design
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation schemas
- **Build Tool**: Vite for fast development and optimized builds

The app follows a single-page application pattern with sections for home, music, events, merchandise, and gallery, plus an admin panel for content management.

## Backend Architecture
The backend uses Express.js with TypeScript in an ESM module setup:

- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **File Uploads**: Multer middleware for handling image uploads with validation
- **API Design**: RESTful endpoints organized by domain (spotify, events, tickets, merch, gallery)
- **Error Handling**: Centralized error middleware with structured JSON responses
- **Development**: Hot reloading with tsx and custom logging middleware

The architecture separates concerns with dedicated service layers for external integrations and a storage abstraction layer.

## Database Schema
Uses PostgreSQL with the following main entities:

- **Users**: Admin authentication system with username/password
- **Tracks**: Music tracks with Spotify integration metadata
- **Events**: Concert events with venue information and ticket tiers
- **Tickets**: Event tickets with customer info, payment status, and unique codes
- **Merch Products**: Merchandise items with inventory management
- **Merch Orders**: Purchase orders with customer and payment details
- **Gallery Images**: Image gallery with captions and active status
- **Spotify Stats**: Cached artist statistics (followers, monthly listeners)

All tables use UUID primary keys and include timestamp tracking.

## Authentication & Authorization
Simple admin authentication system:
- Basic username/password authentication for admin access
- Session-based authentication (preparation for connect-pg-simple)
- Role-based access with isAdmin flag
- Protected admin routes for content management

# External Dependencies

## Third-Party Services

### Spotify Web API Integration
- **Purpose**: Fetch artist statistics, track information, and streaming data
- **Authentication**: Client credentials flow with stored access tokens
- **Endpoints**: Artist stats, track search, and streaming URL generation
- **Caching**: Stats stored in database to reduce API calls

### Paystack Payment Processing  
- **Purpose**: Handle ticket purchases and merchandise sales
- **Features**: Payment initialization, transaction verification, webhook handling
- **Integration**: Redirect-based payment flow with reference tracking
- **Security**: Server-side verification of all transactions

### Email Service Integration
- **Purpose**: Send ticket confirmations and order receipts
- **Implementation**: Prepared for nodemailer with Gmail/SMTP support
- **Templates**: HTML email templates for tickets and merchandise orders
- **Fallback**: Console logging for development when credentials not configured

### Image Upload & Storage
- **Purpose**: Handle gallery images, event photos, and merchandise images
- **Storage**: Local file system with served static assets
- **Validation**: File type and size restrictions (5MB limit, image formats only)
- **Organization**: Organized uploads directory with Express static serving

## Database & Infrastructure

### Neon Database (PostgreSQL)
- **Purpose**: Serverless PostgreSQL database hosting
- **Connection**: @neondatabase/serverless driver for edge-compatible connections
- **Configuration**: Environment variable-based connection string

### Development Tools
- **Drizzle Kit**: Database schema migrations and management
- **Replit Integration**: Custom vite plugins for development environment
- **TypeScript**: Full type safety across frontend, backend, and shared schemas