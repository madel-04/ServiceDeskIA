# ServiceDesk AI - Deployment Guide

## Production Deployment

This guide covers deploying ServiceDesk AI to production.

## Prerequisites

- Docker and Docker Compose
- Domain name (for HTTPS)
- SSL certificate (Let's Encrypt recommended)
- Production MongoDB instance or MongoDB Atlas
- SMTP server for email notifications

## 1. Environment Configuration

Create a production `.env` file:

```env
# Backend Configuration
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/servicedesk?retryWrites=true&w=majority
JWT_SECRET=generate-a-very-long-random-secret-here
JWT_EXPIRE=7d

# CORS (your frontend domain)
CORS_ORIGIN=https://your-domain.com

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# Optional: AI API Keys
GOOGLE_CLOUD_VISION_API_KEY=your-api-key
AZURE_AI_VISION_KEY=your-api-key
```

## 2. SSL/HTTPS Setup

Update `docker-compose.yml` to include nginx with SSL:

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
      - frontend_build:/usr/share/nginx/html
    depends_on:
      - frontend
      - backend
```

## 3. Production Nginx Configuration

Create `nginx.conf`:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # Frontend
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://backend:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.io
    location /socket.io {
        proxy_pass http://backend:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 4. Database Setup

### Option A: MongoDB Atlas (Recommended)

1. Create account at mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update MONGODB_URI in .env

### Option B: Self-hosted MongoDB

```yaml
mongodb:
  image: mongo:7.0
  restart: always
  environment:
    MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER}
    MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
  volumes:
    - mongodb_data:/data/db
    - mongodb_config:/data/configdb
  networks:
    - servicedesk-network
```

## 5. Build and Deploy

```bash
# Build for production
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

## 6. Monitoring and Logging

### Install monitoring tools

```yaml
# Add to docker-compose.prod.yml
services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

### Configure log rotation

```bash
# Create logrotate config
cat > /etc/logrotate.d/servicedesk << EOF
/var/log/servicedesk/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
EOF
```

## 7. Backup Strategy

### Automated MongoDB Backups

```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"
mkdir -p $BACKUP_DIR

docker exec servicedesk-mongodb mongodump \
  --authenticationDatabase admin \
  -u admin -p admin123 \
  --out $BACKUP_DIR/backup_$DATE

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

### Schedule with cron

```bash
# Add to crontab
0 2 * * * /path/to/backup-script.sh
```

## 8. Security Checklist

- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET (min 32 characters)
- [ ] Enable MongoDB authentication
- [ ] Configure firewall (allow only 80, 443)
- [ ] Set up fail2ban
- [ ] Enable HTTPS only
- [ ] Configure CORS properly
- [ ] Keep dependencies updated
- [ ] Set up regular security audits
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Configure CSP headers

## 9. Performance Optimization

### Enable Gzip Compression

```nginx
gzip on;
gzip_vary on;
gzip_min_length 10240;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
```

### Add Caching Headers

```nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### MongoDB Indexing

```javascript
// Create indexes for better performance
db.tickets.createIndex({ createdBy: 1, status: 1 });
db.tickets.createIndex({ office: 1, status: 1 });
db.tickets.createIndex({ location: "2dsphere" });
db.messages.createIndex({ ticket: 1, createdAt: -1 });
```

## 10. Health Checks

Create health check endpoints:

```javascript
// backend/routes/health.js
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});
```

## 11. CI/CD Pipeline (GitHub Actions Example)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /opt/servicedesk
            git pull
            docker-compose down
            docker-compose up -d --build
```

## 12. Troubleshooting

### Check container logs
```bash
docker-compose logs backend
docker-compose logs frontend
docker-compose logs mongodb
```

### Restart services
```bash
docker-compose restart backend
```

### Check resource usage
```bash
docker stats
```

### Database connection issues
```bash
docker-compose exec mongodb mongosh -u admin -p admin123
```

## Support

For production issues, check:
- Application logs: `docker-compose logs`
- MongoDB logs: `docker-compose logs mongodb`
- Nginx logs: `docker-compose logs nginx`
- System logs: `/var/log/syslog`
