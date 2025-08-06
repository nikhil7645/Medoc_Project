# Sample Collection Backend

A comprehensive Node.js + TypeScript backend system for managing healthcare sample collection lifecycle, designed for hospitals, labs, and collection agents.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Sample Management**: Full lifecycle tracking from creation to delivery
- **Multi-tenant Support**: Companies, hospitals, and agents with proper data isolation
- **Offline-first Design**: API designed to support offline mobile applications
- **Security**: Input validation, rate limiting, and security best practices
- **Scalable Architecture**: Modular design with Docker support

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with bcryptjs
- **Validation**: Zod
- **Logging**: Winston
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+ 
- MongoDB 6.0+
- Docker (optional)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration

5. Start development server:
   ```bash
   npm run dev
   ```



## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/profile` - Get user profile

### Samples
- `POST /api/v1/samples` - Create new sample
- `PATCH /api/v1/samples/:id/assign` - Assign sample to agent
- `PATCH /api/v1/samples/:id/collect` - Mark sample as collected
- `PATCH /api/v1/samples/:id/status` - Update sample status

### Agents
- `GET /api/v1/agents/:id/samples` - Get agent's assigned samples

### Hospitals
- `GET /api/v1/hospitals/:id/samples` - Get hospital's samples

## User Roles

- **Admin**: Full system access
- **Hospital Staff**: Create and manage samples
- **Agent**: View and collect assigned samples
- **Lab Staff**: Update sample delivery status

## Data Models

### Sample Lifecycle
1. **Pending** - Created but not assigned
2. **Scheduled** - Assigned to agent with scheduled time
3. **Collected** - Agent has collected the sample
4. **Delivered** - Sample delivered to lab
5. **Cancelled** - Sample collection cancelled

### Key Entities
- **User**: Authentication and authorization
- **Company**: Service providers
- **Hospital**: Healthcare facilities
- **Agent**: Collection personnel
- **Sample**: Sample tracking records

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/sample_collection` |
| `JWT_SECRET` | JWT signing secret | Required in production |
| `JWT_EXPIRES_IN` | JWT expiration time | `24h` |
| `BCRYPT_ROUNDS` | Password hashing rounds | `12` |

## Security Features

- **JWT Authentication**: Stateless token-based auth
- **Password Hashing**: bcrypt with configurable rounds
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Zod schema validation
- **CORS Protection**: Configurable origins
- **Helmet**: Security headers
- **Role-based Access**: Fine-grained permissions

## Offline Support

The API is designed to support offline-first mobile applications:

- **Batch Operations**: Agents can sync multiple updates when online
- **Idempotent Endpoints**: Safe to retry operations
- **Status History**: Track all status changes with timestamps
- **Conflict Resolution**: Last-write-wins with audit trail



### Scripts

- `npm run dev` - Development server with hot reload
- `npm run build` - Build TypeScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code

### Project Structure

```
src/
├── config/          # Configuration
├── controllers/     # Route handlers
├── middleware/      # Express middleware
├── models/         # Mongoose schemas
├── routes/         # API routes
├── services/       # Business logic
├── types/          # TypeScript types
├── utils/          # Utility functions
└── validators/     # Input validation schemas
```

n



