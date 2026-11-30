# Collaborative Task Management Backend

A secure REST API for collaborative team task management built with Node.js, Express.js, and MongoDB. This backend enables teams to collaborate, manage tasks, track progress, and monitor team activities.

## 🌐 Live Deployment

- **Live API:** https://collaborative-task-management-backend.onrender.com
- **Health Check:** https://collaborative-task-management-backend.onrender.com/health
- **API Documentation (Swagger):** https://collaborative-task-management-backend.onrender.com/api/docs/

## 🚀 Features

- User registration and login with JWT authentication
- Password hashing using bcrypt
- Role-based access control (RBAC)
- Team creation and management
- Add and remove team members
- Task creation, updating, and deletion
- Task assignment to team members
- Task status and priority management
- Task filtering, searching, sorting, and pagination
- Due date management and overdue task detection
- Task statistics and analytics
- Team activity tracking
- Request validation using Joi
- Authentication rate limiting
- Security middleware using Helmet
- Centralized error handling
- Logging with Winston and Morgan
- MongoDB Atlas integration
- Swagger API documentation

## 🛠️ Tech Stack

- **Node.js**
- **Express.js**
- **MongoDB**
- **Mongoose**
- **JWT (JSON Web Tokens)**
- **bcryptjs**
- **Joi**
- **Helmet**
- **Express Rate Limit**
- **Winston**
- **Morgan**
- **Swagger**

## 📂 Project Structure

```text
backend/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── utils/
├── validators/
├── logs/
├── server.js
├── package.json
└── README.md
```

## 🔐 Authentication

The API uses JWT-based authentication.

1. Register an account.
2. Log in to receive an authentication token.
3. Include the token in the Authorization header when accessing protected endpoints.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 📖 API Documentation

Interactive API documentation is available through Swagger:

https://collaborative-task-management-backend.onrender.com/api/docs/

## ⚙️ Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/AyushP2006/collaborative-task-management-backend.git
```

### 2. Navigate to the project directory

```bash
cd collaborative-task-management-backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Replace the placeholder values with your actual credentials.

### 5. Start the development server

```bash
npm run dev
```

### 6. Start the production server

```bash
npm start
```

## 📡 API Routes

| Module | Base Route |
|---|---|
| Authentication | `/api/v1/auth` |
| Teams | `/api/v1/teams` |
| Tasks | `/api/v1/tasks` |
| Activities | `/api/v1/activities` |

Refer to Swagger documentation for complete endpoint details, request parameters, and response formats.

## 🛡️ Security

- JWT authentication
- Password hashing
- Role-based authorization
- Joi request validation
- Authentication rate limiting
- Helmet security headers
- Team membership authorization
- Centralized error handling

## 👨‍💻 Author

**Ayush Patel**

GitHub: https://github.com/AyushP2006