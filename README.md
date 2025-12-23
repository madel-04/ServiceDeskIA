# ServiceDesk AI

**Version 2** - Globant Piscine Project 4

A mobile-first application that allows reporting problems and damaged items in Glober offices or homes using geolocation, machine learning, and AI-powered image analysis.

## 🎯 Features

### Core Features
- **Three User Profiles**:
  - **Standard User**: Create tickets, upload media, track status
  - **Service Desk User**: Receive tickets, update status, chat with users
  - **Admin User**: Manage users, offices, view reports and analytics

- **Smart Ticket Management**:
  - AI-powered image analysis for automatic tagging and categorization
  - Geolocation-based incident reporting
  - Media upload (photos/videos) with automatic object recognition
  - Real-time status tracking (open, assigned, in-progress, closed)
  - Email sharing functionality

- **Security & Accessibility**:
  - JWT-based authentication
  - Role-based access control
  - WCAG AA accessibility compliance
  - Mobile-first responsive design

### Bonus Features
- ✅ Real-time in-app chat using Socket.io
- ✅ Admin dashboard with analytics
- ✅ Dark mode support
- ✅ PWA (Progressive Web App) with offline capability
- ✅ Profile photo upload
- ✅ AI-powered ticket suggestions

## 🏗️ Technology Stack

### Backend
- **Runtime**: Node.js 18
- **Framework**: Express.js
- **Database**: MongoDB 7.0
- **Authentication**: JWT (jsonwebtoken)
- **File Upload**: Multer
- **Real-time**: Socket.io
- **AI Analysis**: Pollinations.ai API (or alternatives like Google Cloud Vision)

### Frontend
- **Framework**: React 18
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **Styling**: Custom CSS with CSS Variables
- **PWA**: Service Worker
- **Maps**: React Leaflet (for geolocation)

### DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for production frontend)
- **Development**: Hot reload with nodemon and react-scripts

## 📋 Prerequisites

- **Docker** and **Docker Compose** installed
- **Node.js 18+** (for local development)
- **Git** (for version control)

## 🚀 Quick Start with Docker

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd ServiceDeskAi/ex00
```

### 2. Set up environment variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration
# For development, the default values work fine
```

### 3. Build and run with Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up -d --build
```

### 4. Access the application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

### 5. Create initial admin user

You can register through the UI or create an admin user using MongoDB:

```bash
# Connect to MongoDB container
docker exec -it servicedesk-mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# Switch to servicedesk database
use servicedesk

# Create admin user (update the password hash)
db.users.insertOne({
  email: "admin@servicedesk.com",
  password: "$2a$10$YourHashedPasswordHere",
  firstName: "Admin",
  lastName: "User",
  role: "admin",
  isActive: true,
  preferences: { darkMode: false, notifications: true },
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## 💻 Local Development (Without Docker)

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp ../.env.example .env

# Start MongoDB locally or use a cloud instance
# Update MONGODB_URI in .env

# Run in development mode
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local for React
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm start
```

## 📂 Project Structure

```
ex00/
├── docker-compose.yml          # Docker orchestration
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── README.md                  # This file
│
├── backend/                   # Node.js backend
│   ├── Dockerfile
│   ├── package.json
│   ├── server.js             # Main server file
│   ├── models/               # Mongoose models
│   │   ├── User.js
│   │   ├── Ticket.js
│   │   ├── Office.js
│   │   └── Message.js
│   ├── routes/               # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── tickets.js
│   │   ├── offices.js
│   │   └── chat.js
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js
│   │   └── upload.js
│   └── utils/                # Utility functions
│       └── aiAnalysis.js
│
└── frontend/                 # React frontend
    ├── Dockerfile
    ├── nginx.conf            # Nginx configuration
    ├── package.json
    ├── public/
    │   ├── index.html
    │   └── manifest.json     # PWA manifest
    └── src/
        ├── App.js
        ├── index.js
        ├── store/            # Redux store
        │   ├── store.js
        │   └── slices/
        ├── pages/            # Page components
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── TicketList.js
        │   ├── TicketDetail.js
        │   ├── CreateTicket.js
        │   ├── Profile.js
        │   └── AdminPanel.js
        └── components/       # Reusable components
            ├── Header.js
            └── PrivateRoute.js
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users (Admin only for most)
- `GET /api/users` - Get all users (Admin)
- `POST /api/users` - Create user (Admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/photo` - Upload profile photo
- `DELETE /api/users/:id` - Delete user (Admin)

### Tickets
- `GET /api/tickets` - Get all tickets (filtered by role)
- `POST /api/tickets` - Create ticket (with media upload)
- `GET /api/tickets/:id` - Get ticket by ID
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket
- `POST /api/tickets/:id/share` - Share ticket via email
- `GET /api/tickets/stats/overview` - Get statistics (Service Desk/Admin)

### Offices
- `GET /api/offices` - Get all offices
- `POST /api/offices` - Create office (Admin)
- `GET /api/offices/:id` - Get office by ID
- `PUT /api/offices/:id` - Update office (Admin)
- `DELETE /api/offices/:id` - Delete office (Admin)
- `GET /api/offices/nearby/:lat/:lng` - Get nearby offices

### Chat
- `GET /api/chat/:ticketId` - Get messages for ticket
- `POST /api/chat/:ticketId` - Send message
- `PUT /api/chat/:messageId/read` - Mark message as read

## 🧪 Testing

### Create Sample Data

After starting the application, you can:

1. **Register a standard user** at http://localhost:3000/register
2. **Create offices** (need admin access)
3. **Create tickets** with photos
4. **Test AI image analysis** by uploading images of damaged items

### Test User Roles

1. **Standard User**: 
   - Can create tickets
   - Can view own tickets
   - Can chat on own tickets

2. **Service Desk User**:
   - Can view all tickets
   - Can update ticket status
   - Can assign tickets
   - Can chat on any ticket

3. **Admin User**:
   - Full access to all features
   - Can create users and offices
   - Can view analytics

## 🛠️ Docker Commands

```bash
# Start services
docker-compose up

# Start in detached mode
docker-compose up -d

# Rebuild containers
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Restart a service
docker-compose restart backend

# Execute command in container
docker-compose exec backend npm install <package>

# Clean up (remove volumes)
docker-compose down -v
```

## 🌐 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://admin:admin123@mongodb:27017/servicedesk?authSource=admin
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000

# Optional: Email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Frontend (.env.local)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📱 PWA (Progressive Web App)

The application is configured as a PWA with:
- Service Worker for offline functionality
- Manifest file for installation
- Cache-first strategy for static assets
- Mobile-responsive design

To test PWA features:
1. Build for production: `npm run build`
2. Serve with nginx or use: `npx serve -s build`
3. Open in browser and check "Add to Home Screen"

## ♿ Accessibility (WCAG AA)

- Semantic HTML elements
- ARIA labels for screen readers
- Keyboard navigation support
- Focus indicators
- Color contrast ratios meet AA standards
- Responsive text sizing
- Alt text for images

## 🎨 Dark Mode

Dark mode can be toggled from the header menu. The preference is:
- Stored in user preferences
- Persisted across sessions
- Uses CSS variables for easy theming

## 🤖 AI Image Analysis

The application uses AI to analyze uploaded images:
- **Primary**: Pollinations.ai API (no API key required)
- **Fallback**: Basic analysis based on filename and metadata
- **Alternative**: Can be configured to use Google Cloud Vision or Azure AI Vision

AI analysis provides:
- Object detection and tagging
- Automatic categorization
- Priority suggestions
- Related issue recommendations

## 🔒 Security Best Practices

- Passwords hashed with bcrypt
- JWT tokens for stateless authentication
- Environment variables for sensitive data
- CORS configuration
- Input validation and sanitization
- File upload restrictions
- MongoDB authentication enabled

## 📈 Production Deployment

### Build for Production

```bash
# Build backend (already production-ready in Docker)
cd backend
npm ci --only=production

# Build frontend
cd frontend
npm run build
```

### Production Checklist
- [ ] Update JWT_SECRET with a strong secret
- [ ] Configure production MongoDB instance
- [ ] Set up proper email service
- [ ] Configure HTTPS with SSL certificates
- [ ] Set up CDN for static assets
- [ ] Enable MongoDB backups
- [ ] Configure monitoring and logging
- [ ] Set up CI/CD pipeline

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
docker-compose ps

# View MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### Port Already in Use
```bash
# Find process using port 3000 or 5000
lsof -i :3000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Clear Docker Cache
```bash
# Remove all containers and volumes
docker-compose down -v

# Remove images
docker-compose down --rmi all

# Rebuild from scratch
docker-compose up --build
```

## 📄 License

This project is for educational purposes as part of the Globant Piscine program.

## 👥 Authors

[Your Name]

## 🙏 Acknowledgments

- Globant for the project specifications
- Pollinations.ai for image analysis capabilities
- Open source community for amazing tools and libraries

---

**Happy Coding! 🚀**

For questions or issues, please open an issue in the repository.
