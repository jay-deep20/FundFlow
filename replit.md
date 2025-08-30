# Mutual Fund Analysis Platform

## Overview

A comprehensive financial analysis platform for mutual fund investment planning and performance analysis. The application provides professional-grade calculators, fund comparison tools, and portfolio analysis features for both individual investors and financial professionals. Built with modern web technologies, it offers real-time calculations, interactive charts, and comprehensive fund data management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**React with TypeScript**: Modern component-based architecture using React 18+ with full TypeScript support for type safety and better development experience.

**UI Framework**: Built on shadcn/ui components with Radix UI primitives, providing accessible and customizable design system. Uses Tailwind CSS for styling with CSS variables for theme consistency.

**State Management**: React Query (TanStack Query) for server state management, providing caching, background updates, and optimistic updates for financial data.

**Routing**: Wouter for lightweight client-side routing with minimal bundle size impact.

**Charts and Visualizations**: Chart.js integration for financial charts including line charts for NAV tracking, bar charts for performance comparison, and interactive data visualization.

### Backend Architecture

**Express.js Server**: RESTful API server with TypeScript support, providing endpoints for mutual fund data, calculations, and analysis.

**Middleware Architecture**: Custom logging middleware for API request tracking, error handling middleware for graceful error responses, and CORS setup for client-server communication.

**Financial Calculations Engine**: Dedicated modules for SIP calculations, CAGR computation, rolling returns analysis, and fund swap cost-benefit analysis.

**In-Memory Storage**: Development-focused storage implementation with comprehensive sample data for Indian mutual funds, supporting filters, search, and pagination.

### Data Management

**Schema Design**: Drizzle ORM with PostgreSQL schema for production deployment, including tables for mutual funds metadata, NAV history, and performance tracking.

**Type Safety**: Shared schema types between frontend and backend using Zod validation schemas, ensuring data consistency across the application.

**Sample Data**: Rich dataset of Indian mutual funds including equity, debt, hybrid, and gold funds with realistic performance metrics, expense ratios, and fund manager information.

### Component Architecture

**Calculator Components**: Modular calculator components for SIP planning, rolling returns analysis, NAV tracking, and fund swap analysis with real-time updates.

**Fund Database**: Comprehensive fund listing with advanced filtering, search capabilities, pagination, and detailed fund profile cards.

**Analysis Tools**: Performance comparison charts, historical returns visualization, and risk analysis components with interactive data exploration.

**Layout System**: Responsive design with mobile-first approach, sticky navigation, and optimized for financial data presentation.

### Development Tools

**Build System**: Vite for fast development and optimized production builds with hot module replacement and TypeScript support.

**Development Environment**: Integrated with Replit development tools including runtime error overlay and cartographer for enhanced debugging.

**Code Quality**: ESLint and TypeScript strict mode configuration for code quality and type safety enforcement.

## External Dependencies

### Core Technologies
- **React 18+**: Frontend framework with hooks and modern patterns
- **TypeScript**: Type safety across frontend and backend
- **Express.js**: Backend API server framework
- **Drizzle ORM**: Database ORM with TypeScript support

### Database Integration
- **PostgreSQL**: Production database (configured via DATABASE_URL)
- **Neon Database**: Serverless PostgreSQL for cloud deployment

### UI and Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Pre-built component library
- **Lucide React**: Icon library for financial interfaces

### Data Visualization
- **Chart.js**: Canvas-based charting library for financial data
- **React Hook Form**: Form management with validation
- **Date-fns**: Date manipulation for financial calculations

### Development and Build
- **Vite**: Build tool and development server
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing pipeline

### Production APIs (Future Integration)
- **AMFI APIs**: Official mutual fund data from Association of Mutual Funds in India
- **NSE/BSE APIs**: Real-time NAV updates from stock exchanges
- **Fund House APIs**: Direct integration with major fund houses (HDFC, SBI, ICICI)
- **Financial Data Providers**: Integration with Economic Times, Value Research, and other financial data sources

### Session and State Management
- **TanStack Query**: Server state management and caching
- **Connect-pg-simple**: PostgreSQL session store for production