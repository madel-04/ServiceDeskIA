# 🚀 EXECUTION INSTRUCTIONS - ServiceDesk AI

## Quick Execution Summary

This document provides the fastest way to execute and test the ServiceDesk AI project.

---

## ⚡ One-Command Start

```bash
cd /home/may/trabajos/ServiceDeskAi/ex00 && chmod +x start.sh && ./start.sh
```

Then open: **http://localhost:3000**

---

## 📝 Step-by-Step Execution

### 1. Navigate to Project Directory
```bash
cd /home/may/trabajos/ServiceDeskAi/ex00
```

### 2. Copy Environment File
```bash
cp .env.example .env
```

### 3. Start Application with Docker
```bash
docker-compose up --build -d
```

### 4. Wait for Services (30 seconds)
```bash
# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 5. Seed Database (Optional but Recommended)
```bash
docker-compose exec backend node seed.js
```

This creates:
- **4 test users** (1 admin, 1 service desk, 2 standard)
- **3 offices** (New York, San Francisco, Austin)
- **6 sample tickets** (various categories and statuses)

### 6. Access Application
```
Frontend: http://localhost:3000
Backend:  http://localhost:5000
Health:   http://localhost:5000/health
```

---

## 🧪 Testing Credentials

After running the seed script, you can login with:

### Admin Account
```
Email: admin@servicedesk.com
Password: admin123
```
**Can do**: Everything (create users, offices, manage all tickets)

### Service Desk Account
```
Email: servicedesk@servicedesk.com
Password: service123
```
**Can do**: View/manage all tickets, update status, chat

### Standard User Accounts
```
Email: john.doe@company.com
Password: user123

Email: jane.smith@company.com
Password: user123
```
**Can do**: Create tickets, view own tickets, chat on own tickets

---

## 🎯 Testing Workflow

### Basic Workflow (5 minutes)

1. **Login as Standard User**
   - Go to http://localhost:3000
   - Login with: `john.doe@company.com` / `user123`
   - See dashboard with statistics

2. **View Existing Tickets**
   - Click "Tickets" in header
   - See list of tickets created by the seed script
   - Click on a ticket to view details

3. **Create a New Ticket**
   - Click "+ New Ticket"
   - Fill in:
     - Title: "Test Ticket"
     - Description: "Testing the system"
     - Category: Hardware
     - Priority: Medium
     - Office: Select "Main Office - New York"
     - (Optional) Upload an image
   - Click "Create Ticket"
   - See AI analysis if image uploaded

4. **Test Service Desk Role**
   - Logout (click Logout in header)
   - Login with: `servicedesk@servicedesk.com` / `service123`
   - Go to "Tickets"
   - See ALL tickets (not just your own)
   - Click on a ticket
   - Change status to "in-progress"
   - See the update

5. **Test Admin Role**
   - Logout
   - Login with: `admin@servicedesk.com` / `admin123`
   - Click "Admin" in header
   - See all users and offices
   - Create a new user:
     - Click "+ New User"
     - Fill in details
     - Select role
     - Click "Create User"
   - Create a new office:
     - Click "+ New Office"
     - Enter office details
     - Click "Create Office"

6. **Test Dark Mode**
   - Click moon/sun icon in header
   - See theme change
   - Preference is saved

### Advanced Testing (10 minutes)

7. **Test Chat (Real-time)**
   - Open ticket detail in one browser/tab as standard user
   - Open same ticket in another browser/tab as service desk user
   - Send messages from both sides
   - See real-time updates

8. **Test AI Image Analysis**
   - Create a ticket
   - Upload an image of damaged equipment
   - Submit ticket
   - View ticket details
   - See AI-generated tags and suggestions

9. **Test Email Sharing**
   - Open a ticket
   - Click "Share" (if button exists)
   - Enter email address
   - Check console for email status (email service needs configuration)

10. **Test Mobile View**
    - Resize browser to mobile size (375px width)
    - Or use Chrome DevTools mobile emulation
    - Navigate through the app
    - Verify mobile-first design

---

## 🛠️ Common Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Restart Services
```bash
# All services
docker-compose restart

# Specific service
docker-compose restart backend
```

### Stop Everything
```bash
docker-compose down
```

### Reset Database
```bash
# Stop and remove volumes
docker-compose down -v

# Restart
docker-compose up -d

# Re-seed
docker-compose exec backend node seed.js
```

### Execute Commands in Container
```bash
# Backend container
docker-compose exec backend npm install package-name
docker-compose exec backend node seed.js

# MongoDB shell
docker exec -it servicedesk-mongodb mongosh -u admin -p admin123
```

---

## 📊 Verification Checklist

After starting the application, verify:

- [ ] Frontend loads at http://localhost:3000
- [ ] Backend health check works: http://localhost:5000/health
- [ ] Can register a new user
- [ ] Can login with test credentials
- [ ] Dashboard shows statistics
- [ ] Can view tickets list
- [ ] Can create a new ticket
- [ ] Can upload images to ticket
- [ ] Can view ticket details
- [ ] Dark mode toggle works
- [ ] Service desk can see all tickets
- [ ] Admin can access admin panel
- [ ] Chat messages send in real-time (if tested with 2 browsers)

---

## 🐛 Troubleshooting

### Frontend not loading
```bash
# Check if frontend container is running
docker-compose ps

# Check logs
docker-compose logs frontend

# Rebuild
docker-compose up --build frontend
```

### Backend API errors
```bash
# Check backend logs
docker-compose logs backend

# Restart backend
docker-compose restart backend

# Check MongoDB connection
docker-compose logs mongodb
```

### MongoDB connection failed
```bash
# Check MongoDB container
docker-compose ps mongodb

# Restart MongoDB
docker-compose restart mongodb

# Check logs
docker-compose logs mongodb
```

### Port already in use
```bash
# Find process using port
lsof -i :3000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change ports in docker-compose.yml
```

### Seed script fails
```bash
# Check if MongoDB is ready
docker-compose logs mongodb

# Try running seed again
docker-compose exec backend node seed.js

# Manual seed via MongoDB shell
docker exec -it servicedesk-mongodb mongosh -u admin -p admin123
```

---

## 📁 File Locations

### Configuration
- Docker: `/home/may/trabajos/ServiceDeskAi/ex00/docker-compose.yml`
- Environment: `/home/may/trabajos/ServiceDeskAi/ex00/.env`

### Backend
- Code: `/home/may/trabajos/ServiceDeskAi/ex00/backend/`
- Server: `/home/may/trabajos/ServiceDeskAi/ex00/backend/server.js`
- Seed: `/home/may/trabajos/ServiceDeskAi/ex00/backend/seed.js`

### Frontend
- Code: `/home/may/trabajos/ServiceDeskAi/ex00/frontend/src/`
- Build: `/home/may/trabajos/ServiceDeskAi/ex00/frontend/build/`

### Documentation
- Main README: `/home/may/trabajos/ServiceDeskAi/ex00/README.md`
- API Docs: `/home/may/trabajos/ServiceDeskAi/ex00/API_DOCUMENTATION.md`
- Deployment: `/home/may/trabajos/ServiceDeskAi/ex00/DEPLOYMENT.md`
- This file: `/home/may/trabajos/ServiceDeskAi/ex00/EXECUTION_INSTRUCTIONS.md`

---

## 🎬 Demo Scenario

**Perfect Demo Flow (3 minutes):**

1. **Show Login** (10s)
   - Open http://localhost:3000
   - Login as `admin@servicedesk.com` / `admin123`

2. **Show Dashboard** (20s)
   - See ticket statistics
   - Explain the metrics
   - Show recent tickets

3. **Show Admin Panel** (30s)
   - Click "Admin"
   - Show user management
   - Show office management
   - Create a new user (live demo)

4. **Create a Ticket** (40s)
   - Click "+ New Ticket"
   - Fill in details
   - Upload an image
   - Submit
   - Show AI analysis results

5. **Show Ticket Management** (30s)
   - Go to "Tickets"
   - Click on a ticket
   - Update status
   - Show the change

6. **Show Features** (30s)
   - Toggle dark mode
   - Show mobile responsiveness (resize browser)
   - Show chat (if time permits)

7. **Explain Architecture** (30s)
   - Show `docker-compose ps`
   - Explain three containers
   - Show logs with `docker-compose logs -f`

**Total: ~3 minutes**

---

## 📤 Submission Checklist

Before submitting:

- [ ] All files in `/home/may/trabajos/ServiceDeskAi/ex00/`
- [ ] No `node_modules/` in repository
- [ ] `.env.example` present (not `.env`)
- [ ] README.md is complete
- [ ] Docker files are present
- [ ] Application runs with `docker-compose up`
- [ ] Can create at least one ticket successfully
- [ ] All three user roles work
- [ ] AI image analysis works (or has fallback)
- [ ] Git repository is clean
- [ ] No sensitive data in code

---

## 🎉 Success Metrics

Your project is **SUCCESSFUL** if:

✅ Application starts with `docker-compose up`
✅ Frontend accessible at http://localhost:3000
✅ Can register and login
✅ Can create tickets with images
✅ Three user roles work correctly
✅ AI analysis provides tags/suggestions
✅ Dark mode works
✅ Mobile responsive
✅ Admin can manage users and offices
✅ Service desk can manage all tickets
✅ Standard users can only see own tickets

---

## 📞 Quick Reference

| Component | URL/Command |
|-----------|-------------|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/health |
| MongoDB | localhost:27017 |
| Start App | `docker-compose up -d` |
| Stop App | `docker-compose down` |
| View Logs | `docker-compose logs -f` |
| Seed DB | `docker-compose exec backend node seed.js` |

---

**Ready to Execute! 🚀**

Start with: `cd /home/may/trabajos/ServiceDeskAi/ex00 && docker-compose up -d`

For detailed information, see:
- **README.md** - Complete documentation
- **API_DOCUMENTATION.md** - API reference
- **DEPLOYMENT.md** - Production deployment
- **PROJECT_SUMMARY.md** - Project overview
