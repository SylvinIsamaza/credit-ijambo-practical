# Credit Jambo Admin Portal

Complete admin management system for Credit Jambo savings platform with both backend API and frontend dashboard.

## 🏗️ System Architecture

This admin portal consists of two main components:
- **Backend**: Node.js/TypeScript API server (`/backend`)
- **Frontend**: Next.js admin dashboard (`/frontend`)

## ⚠️ Important Setup Requirements

### Shared Database Configuration

**CRITICAL**: The admin portal and client portal **MUST share the same database** for proper functionality. This shared database is essential for:

- **Device Verification**: Users can verify their devices across both portals
- **Session Management**: Unified session tracking and security
- **User Authentication**: Consistent login and security features
- **Data Synchronization**: Real-time updates between admin and client views

### Database Connection

Both portals should use the same `DATABASE_URL`:
```env
DATABASE_URL="postgresql://saving_manager:Test@2025@localhost:5432/saving"
```

## 📧 Email & OTP Configuration

### SMTP Setup
Configure SMTP settings in both backend environments:
```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
FROM_EMAIL="Credit Jambo <noreply@creditjambo.com>"
```

### OTP Logging (Development)
**Important**: If SMTP is not configured or fails, OTP codes are automatically logged in the backend console for development purposes. Check the backend logs to retrieve OTP codes when email delivery is not working.

```bash
# View backend logs to find OTP codes
docker-compose logs backend | grep "OTP"
# or for local development
tail -f backend/logs/app.log | grep "OTP"
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ and pnpm (for local development)
- PostgreSQL database (shared with client portal)

### Full System Setup
```bash
# 1. Start backend services
cd backend
cp .env.example .env
# Edit .env with your database configuration
docker-compose up --build

# 2. Start frontend (in new terminal)
cd frontend
cp .env.example .env.local
# Edit .env.local with backend API URL
pnpm install
pnpm dev
```

### Access Points
- **Admin Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs

## 📁 Project Structure

```
admin/
├── backend/           # Node.js API server
│   ├── src/          # Source code
│   ├── prisma/       # Database schema & migrations
│   ├── docker-compose.yml
│   └── README.md     # Backend documentation
├── frontend/         # Next.js admin dashboard
│   ├── app/          # Next.js app router pages
│   ├── components/   # React components
│   ├── services/     # API services
│   └── README.md     # Frontend documentation
└── README.md         # This file
```

## 🔧 Configuration

### Backend Configuration
See `backend/.env.example` for all available options:
- Database connection
- JWT secrets
- SMTP settings
- Redis configuration
- MinIO file storage

### Frontend Configuration
See `frontend/.env.example` for frontend settings:
- API URL configuration
- Application branding

## 🔐 Security Notes

1. **Database Security**: Ensure the shared database has proper access controls
2. **Environment Variables**: Never commit real credentials to version control
3. **SMTP Configuration**: Use app passwords for Gmail SMTP
4. **Admin Registration**: Secure the `ADMIN_REGISTRATION_SECRET`
5. **Production Deployment**: Change all default secrets in production

## 🐳 Docker Deployment

### Development
```bash
# Backend with all services
cd backend
docker-compose up --build

# Frontend
cd frontend
docker build -t admin-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=http://localhost:5000/api admin-frontend
```

### Production
Ensure proper environment variables for production deployment and use managed services for database, Redis, and file storage.

## 🔍 Troubleshooting

### Common Issues

**Database Connection**
- Verify both portals use the same `DATABASE_URL`
- Check database is accessible from both applications
- Ensure database migrations are applied

**Email/OTP Issues**
- Check SMTP configuration in backend `.env`
- Look for OTP codes in backend logs if email fails
- Verify email credentials and app passwords

**Frontend-Backend Connection**
- Ensure `NEXT_PUBLIC_API_URL` points to correct backend
- Check backend is running and accessible
- Verify CORS configuration allows frontend domain

### Logs and Debugging
```bash
# Backend logs
docker-compose logs backend

# Frontend logs
docker logs <frontend-container-name>

# Database connection test
docker-compose exec postgres psql -U saving_manager -d saving
```

## 📚 Documentation

- **Backend API**: See `backend/README.md` for complete API documentation
- **Frontend**: See `frontend/README.md` for component and page documentation
- **API Docs**: Available at http://localhost:5000/api-docs when backend is running

## 🤝 Development Workflow

1. Set up shared database connection
2. Configure SMTP or use OTP logging for development
3. Start backend services with Docker Compose
4. Start frontend development server
5. Use API documentation for integration
6. Monitor logs for OTP codes during development

---

**Note**: This admin portal is designed to work alongside the client portal with a shared database for unified user management and device verification.