# Quiz Inteligência Digital - Combate às Fake News

## Overview

This is a React-based educational quiz application designed to combat misinformation and teach digital literacy. The application presents age-appropriate questions about fake news detection and information verification, targeting two age groups: under 30 and over 30. Users complete a personalized quiz, receive scores, and can provide feedback through a survey. The system also includes analytics to track performance across different age groups.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React with TypeScript**: Modern component-based architecture using functional components and hooks
- **Vite Build System**: Fast development server and optimized production builds
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **State Management**: React Query for server state management and React Hook Form for form handling
- **Routing**: Wouter for lightweight client-side routing
- **Component Structure**: Well-organized component library with reusable UI components following design system principles

### Backend Architecture
- **Express.js Server**: RESTful API with TypeScript support
- **Development Setup**: Hot reload development server with Vite integration
- **Storage Layer**: Abstracted storage interface supporting both in-memory and database implementations
- **API Endpoints**: 
  - POST `/api/quiz-sessions` - Create new quiz sessions
  - GET `/api/analytics/:ageGroup` - Retrieve analytics by age group
  - GET `/api/analytics` - Retrieve overall analytics

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: 
  - Users table with basic demographic information
  - Quiz sessions table storing user responses, scores, and survey data
- **Migration Management**: Drizzle Kit for database schema migrations
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage
- Currently implements basic session handling without complex authentication flows

### External Dependencies
- **Database Provider**: Neon Database (@neondatabase/serverless) for serverless PostgreSQL
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Form Validation**: Zod for runtime type validation and schema definitions
- **Development Tools**: 
  - Replit integration for cloud development
  - ESBuild for production bundling
  - TypeScript for type safety across the stack

The architecture follows a clean separation of concerns with shared TypeScript schemas between frontend and backend, ensuring type consistency across the full stack. The application is designed for educational use with analytics capabilities to track learning effectiveness across different demographics.