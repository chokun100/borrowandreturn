# Project Overview: Borrow and Return System

This project is a full-stack web application consisting of a backend API server and a frontend Next.js application. The system is designed for managing item borrowing and returning, with features for tracking users, items, and borrowing history.

## Project Structure

```
borrowandreturn/
├── backend/           # Hono.js API server with Prisma ORM
└── frontend/          # Next.js 14 (app directory) with HeroUI
```

## Backend (Hono.js + Prisma)

Technology stack:
- Runtime: Bun
- Framework: Hono.js
- Database: PostgreSQL (NeonDB) with Prisma ORM
- Language: TypeScript

### Key Files
- `src/index.ts` - Main entry point with API routes
- `prisma/schema.prisma` - Database schema definition
- `src/prisma.ts` - Prisma client initialization

### Database Schema
The application uses PostgreSQL with three main models:
1. **User** - Contains user information (id, email, name, password)
2. **Item** - Represents items that can be borrowed (name, price, quantity, borrow status)
3. **BorrowHistory** - Tracks borrowing transactions (borrower, item, dates)

### API Endpoints
- GET `/` - Returns a greeting message and list of users
- GET `/greet` - Returns a simple greeting message

### Development Commands
```bash
# Install dependencies
bun install

# Run development server
bun run dev

# Generate Prisma client
bun run prisma:generate

# Run database migrations
bun run prisma:migrate

# Open Prisma Studio (database GUI)
bun run prisma:studio
```

## Frontend (Next.js + HeroUI)

Technology stack:
- Framework: Next.js 14 (app directory)
- UI Library: HeroUI v2
- Styling: Tailwind CSS
- Language: TypeScript

### Key Features
- Uses the new Next.js 14 app directory structure
- Implements HeroUI components for UI elements
- Configured with Tailwind CSS for styling
- Responsive design with mobile support

### Development Commands
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint
```

## Development Workflow

1. Start the backend server:
   ```bash
   cd backend
   bun run dev
   ```

2. In a separate terminal, start the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. The backend API will be available at `http://localhost:3000`
4. The frontend will be available at `http://localhost:3001` (or next available port)

## Environment Variables

### Backend
Create a `.env` file in the backend directory with your NeonDB connection string:
```
DATABASE_URL="postgresql://neondb_owner:YOUR_PASSWORD@YOUR_NEONDB_HOST/borrow_system_01?sslmode=require&channel_binding=require"
```

## Project Status
The backend has been configured to use NeonDB (PostgreSQL) with Prisma migrations set up. The frontend is based on a HeroUI template with standard components already configured.