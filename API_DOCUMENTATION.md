# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "userId",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "standard"
  }
}
```

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** Same as Register

### Get Current User
**GET** `/auth/me`

**Headers:** Requires Authentication

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "userId",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "standard",
    "profilePhoto": "/uploads/photo.jpg",
    "preferences": {
      "darkMode": false,
      "notifications": true
    }
  }
}
```

---

## Ticket Endpoints

### Get All Tickets
**GET** `/tickets?status=open&office=officeId`

**Headers:** Requires Authentication

**Query Parameters:**
- `status` (optional): Filter by status (open, assigned, in-progress, closed)
- `office` (optional): Filter by office ID

**Response:**
```json
{
  "success": true,
  "count": 10,
  "tickets": [
    {
      "_id": "ticketId",
      "title": "Broken Monitor",
      "description": "Monitor not turning on",
      "status": "open",
      "priority": "high",
      "category": "hardware",
      "createdBy": {
        "firstName": "John",
        "lastName": "Doe"
      },
      "office": {
        "name": "Main Office"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### Create Ticket
**POST** `/tickets`

**Headers:** 
- Requires Authentication
- Content-Type: multipart/form-data

**Form Data:**
- `title` (required): Ticket title
- `description` (required): Ticket description
- `category`: hardware | software | network | facility | other
- `priority`: low | medium | high | urgent
- `office` (required): Office ID
- `workstation`: Workstation identifier
- `location`: JSON string with coordinates
- `media`: Files (images/videos)

**Response:**
```json
{
  "success": true,
  "ticket": {
    "_id": "ticketId",
    "title": "Broken Monitor",
    "description": "Monitor not turning on",
    "status": "open",
    "priority": "high",
    "media": [
      {
        "url": "/uploads/image.jpg",
        "type": "image",
        "aiAnalysis": {
          "tags": ["monitor", "electronics", "broken"],
          "objects": ["monitor"],
          "description": "Damaged computer monitor",
          "confidence": 0.85
        }
      }
    ],
    "aiSuggestions": {
      "category": "hardware",
      "priority": "high",
      "confidence": 0.75
    }
  }
}
```

### Update Ticket
**PUT** `/tickets/:id`

**Headers:** Requires Authentication

**Request Body:**
```json
{
  "status": "in-progress",
  "assignedTo": "userId",
  "resolution": "Monitor replaced"
}
```

### Share Ticket via Email
**POST** `/tickets/:id/share`

**Headers:** Requires Authentication

**Request Body:**
```json
{
  "email": "recipient@example.com"
}
```

---

## Office Endpoints

### Get All Offices
**GET** `/offices`

**Headers:** Requires Authentication

**Response:**
```json
{
  "success": true,
  "count": 5,
  "offices": [
    {
      "_id": "officeId",
      "name": "Main Office",
      "address": {
        "street": "123 Main St",
        "city": "New York",
        "country": "USA"
      },
      "location": {
        "type": "Point",
        "coordinates": [-73.935242, 40.730610]
      }
    }
  ]
}
```

### Create Office (Admin Only)
**POST** `/offices`

**Headers:** Requires Authentication (Admin)

**Request Body:**
```json
{
  "name": "New Office",
  "address": {
    "street": "456 Oak Ave",
    "city": "Los Angeles",
    "state": "CA",
    "country": "USA",
    "zipCode": "90001"
  },
  "location": {
    "type": "Point",
    "coordinates": [-118.243683, 34.052235]
  },
  "workstations": ["WS-001", "WS-002"]
}
```

---

## User Management (Admin)

### Get All Users
**GET** `/users`

**Headers:** Requires Authentication (Admin)

### Create User
**POST** `/users`

**Headers:** Requires Authentication (Admin)

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "service_desk",
  "phone": "+1234567890"
}
```

---

## Chat Endpoints

### Get Messages for Ticket
**GET** `/chat/:ticketId`

**Headers:** Requires Authentication

**Response:**
```json
{
  "success": true,
  "count": 3,
  "messages": [
    {
      "_id": "messageId",
      "sender": {
        "firstName": "John",
        "lastName": "Doe",
        "role": "standard"
      },
      "message": "The monitor is still not working",
      "createdAt": "2024-01-01T10:00:00.000Z",
      "isRead": true
    }
  ]
}
```

### Send Message
**POST** `/chat/:ticketId`

**Headers:** Requires Authentication

**Request Body:**
```json
{
  "message": "I will check this immediately"
}
```

---

## Error Responses

All endpoints return error responses in this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error
