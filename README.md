# Customer Project Management System

## Project Structure
- **backend/** - .NET 8 Clean Architecture API
- **frontend/** - React + Vite + TypeScript application

## Prerequisites
- .NET 8 SDK
- Node.js 20+
- SQL Server (with Windows Authentication)

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd CustomerProjectManagement/backend
```

2. Create the database:
```bash
cd src/CustomerProjectManagement.API
dotnet ef migrations add InitialCreate
dotnet ef database update
```
Note: If Entity Framework Core tools are not installed, run:
```bash
dotnet tool install --global dotnet-ef
```

3. Run the backend:
```bash
dotnet run
```
The API will start at http://localhost:5000
Swagger UI will be available at http://localhost:5000/swagger

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd CustomerProjectManagement/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```
The frontend will start at http://localhost:5173

## Testing the Application

1. Start the backend API first (port 5000)
2. Start the frontend application (port 5173)
3. Open http://localhost:5173 in your browser
4. Use the test form to:
   - Enter a value in the input field
   - Click "Add Item" to save to database
   - View saved items in the list below

## Environment Configuration

### Backend
- **Development**: `appsettings.Development.json` - Uses CustomerProjectManagementDev database
- **Production**: `appsettings.json` - Uses CustomerProjectManagementProd database

### Frontend
- **Development**: `.env.development` - Points to http://localhost:5000/api
- **Production**: `.env.production` - Points to /api (relative path)

## Architecture

### Backend (Clean Architecture)
- **API Layer**: Controllers and Program.cs
- **Application Layer**: Services and DTOs
- **Domain Layer**: Entities and Interfaces
- **Infrastructure Layer**: Database Context, Repositories, and Logging

### Frontend
- **Context API**: State management
- **Services**: API communication layer
- **Components**: React components

## Logging
Serilog is configured to write daily rolling log files to the `Logs/` directory in the API project.