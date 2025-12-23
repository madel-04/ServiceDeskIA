# 🚀 QUICK START GUIDE - ServiceDesk AI

## ⚡ Fastest Way to Get Started (3 Steps!)

### Step 1: Navigate to the project
```bash
cd /home/may/trabajos/ServiceDeskAi/ex00
```

### Step 2: Make the start script executable and run it
```bash
chmod +x start.sh
./start.sh
```

### Step 3: Open your browser
```
http://localhost:3000
```

That's it! 🎉

---

## 📋 Manual Setup (Alternative)

If you prefer manual setup or the script doesn't work:

### 1. Copy environment file
```bash
cp .env.example .env
```

### 2. Start with Docker Compose
```bash
docker-compose up --build
```

### 3. Access the application
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000/health
- **MongoDB**: localhost:27017

---

## 👤 First User Setup

### Option 1: Register through UI (Recommended)
1. Go to http://localhost:3000
2. Click "Register here"
3. Fill in your details
4. You'll be logged in automatically

### Option 2: Create Admin User via MongoDB

```bash
# Connect to MongoDB container
docker exec -it servicedesk-mongodb mongosh -u admin -p admin123 --authenticationDatabase admin

# In mongosh, run:
use servicedesk

db.users.insertOne({
  email: "admin@servicedesk.com",
  password: "$2a$10$XYZ...",  // Use bcrypt to hash your password
  firstName: "Admin",
  lastName: "User",
  role: "admin",
  isActive: true,
  preferences: { darkMode: false, notifications: true },
  createdAt: new Date(),
  updatedAt: new Date()
})
```

To hash a password with bcrypt:
```bash
docker exec -it servicedesk-backend node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('YourPassword123', 10).then(hash => console.log(hash));"
```

---

## 🧪 Testing the Application

### 1. Create an Office (Admin Required)

First, you need an admin account. Then:
1. Login as admin
2. Go to Admin Panel
3. Click "+ New Office"
4. Fill in:
   - Name: "Main Office"
   - City: "New York"
   - Longitude: -73.935242
   - Latitude: 40.730610
5. Click "Create Office"

### 2. Create a Ticket

1. Click "New Ticket" in the header
2. Fill in the form:
   - Title: "Broken Monitor"
   - Description: "Monitor is not turning on"
   - Category: Hardware
   - Priority: High
   - Office: Select the office you created
   - Upload a photo (optional)
3. Click "Create Ticket"

### 3. View and Manage Tickets

- **Dashboard**: See overview and statistics
- **My Tickets**: View all your tickets
- **Click on a ticket**: See details and chat

---

## 📱 Testing Different User Roles

### Standard User
- Can create tickets
- Can view own tickets only
- Can chat on own tickets
- Can update profile

### Service Desk User
To create a service desk user:
1. Login as admin
2. Go to Admin Panel
3. Create user with role "service_desk"
4. Login with that user

Service Desk can:
- View all tickets
- Update ticket status
- Assign tickets
- Chat on any ticket

### Admin User
Admin can:
- Everything service desk can do
- Create/manage users
- Create/manage offices
- View analytics

---

## 🎨 Testing Features

### Dark Mode
- Click the moon/sun icon in the header
- Preference is saved automatically

### AI Image Analysis
- Create a ticket
- Upload an image of broken equipment
- Check the ticket details to see AI-detected tags and suggestions

### Real-time Chat
- Open a ticket
- Send a message
- If you have another browser/tab open with service desk user, you'll see messages in real-time

### Geolocation
- When creating a ticket, your location is automatically detected
- You can view ticket locations on a map (if implemented)

---

## 🛠️ Useful Commands

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Restart a service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Stop everything
```bash
docker-compose down
```

### Stop and remove all data
```bash
docker-compose down -v
```

### Rebuild after code changes
```bash
docker-compose up --build
```

### Execute commands in container
```bash
# Backend
docker-compose exec backend npm install new-package

# MongoDB shell
docker exec -it servicedesk-mongodb mongosh -u admin -p admin123
```

---

## 📊 Testing API Endpoints

### Using curl

#### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

#### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Get Tickets (requires token)
```bash
curl http://localhost:5000/api/tickets \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman or Thunder Client
1. Import the API endpoints from `API_DOCUMENTATION.md`
2. Set up environment variable for `token`
3. Test all endpoints

---

## 🐛 Common Issues and Solutions

### Port already in use
```bash
# Find what's using the port
lsof -i :3000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different ports in docker-compose.yml
```

### MongoDB connection failed
```bash
# Check if MongoDB is running
docker-compose ps

# Restart MongoDB
docker-compose restart mongodb

# Check logs
docker-compose logs mongodb
```

### Frontend not loading
```bash
# Check if frontend is running
docker-compose ps

# Rebuild frontend
docker-compose up --build frontend

# Check browser console for errors
```

### Backend API errors
```bash
# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend

# Check environment variables
docker-compose exec backend env | grep MONGODB
```

### Can't upload files
```bash
# Check uploads directory permissions
docker-compose exec backend ls -la uploads

# Create uploads directory if missing
docker-compose exec backend mkdir -p uploads
docker-compose exec backend chmod 777 uploads
```

---

## 📚 Next Steps

1. **Read the full documentation**:
   - `README.md` - Complete project documentation
   - `API_DOCUMENTATION.md` - API reference
   - `DEPLOYMENT.md` - Production deployment guide

2. **Explore the code**:
   - Backend: `backend/` directory
   - Frontend: `frontend/src/` directory
   - Models: `backend/models/`
   - Routes: `backend/routes/`

3. **Customize the application**:
   - Add more features
   - Modify the UI
   - Integrate additional AI services
   - Add more ticket categories

4. **Deploy to production**:
   - Follow `DEPLOYMENT.md`
   - Set up SSL certificates
   - Configure production database
   - Set up monitoring

---

## 🎯 Project Checklist

### Mandatory Features
- [x] Three user profiles (Standard, Service Desk, Admin)
- [x] JWT authentication
- [x] Mobile-first design
- [x] WCAG AA accessibility
- [x] Ticket creation with media upload
- [x] Geolocation integration
- [x] AI image analysis
- [x] Report sharing via email
- [x] Ticket history and status tracking
- [x] Docker containerization
- [x] Node.js + Express + MongoDB backend
- [x] React + Redux frontend

### Bonus Features
- [x] In-app chat (Socket.io)
- [x] Admin module
- [x] Profile photo upload
- [x] Dark mode
- [x] PWA (offline mode)

---

## 💡 Tips for Success

1. **Start with the basics**: Register → Create Office → Create Ticket
2. **Test each user role**: Create different users with different roles
3. **Try the AI features**: Upload images to see AI analysis
4. **Check the chat**: Open tickets in multiple tabs to see real-time updates
5. **Explore the admin panel**: See all the management features
6. **Read the logs**: If something doesn't work, check `docker-compose logs`

---

## 🆘 Getting Help

If you encounter issues:

1. **Check the logs**: `docker-compose logs -f`
2. **Verify .env file**: Make sure all required variables are set
3. **Restart services**: `docker-compose restart`
4. **Rebuild**: `docker-compose up --build`
5. **Check GitHub issues**: Search for similar problems
6. **Read documentation**: `README.md` has detailed troubleshooting

---

## ✅ Success Criteria

Your application is working correctly if you can:

1. ✅ Register and login
2. ✅ Create an office (as admin)
3. ✅ Create a ticket with photo
4. ✅ See AI-generated tags on the ticket
5. ✅ Change ticket status (as service desk)
6. ✅ Send messages in ticket chat
7. ✅ Toggle dark mode
8. ✅ View ticket statistics on dashboard

---

**Happy Coding! 🚀**

For detailed information, see `README.md`
For API details, see `API_DOCUMENTATION.md`
For deployment, see `DEPLOYMENT.md`
