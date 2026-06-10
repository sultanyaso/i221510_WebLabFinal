# Library Management System — Backend API

A RESTful backend API for a library management system built with Node.js, Express, MongoDB, and JWT authentication.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Authorization**: Role-based middleware
- **Validation**: express-validator

---

## Project Structure

```
library-management-system/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── catalogController.js # Book CRUD
│   │   ├── borrowController.js  # Borrowing logic
│   │   └── memberController.js  # Member management
│   ├── middleware/
│   │   ├── auth.js              # JWT verify + role guard
│   │   ├── errorHandler.js      # Global error handler
│   │   └── validate.js          # express-validator helper
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Book.js              # Book model
│   │   └── Borrow.js            # Borrow record model
│   ├── routes/
│   │   ├── auth.js
│   │   ├── catalog.js
│   │   ├── borrow.js
│   │   └── members.js
│   ├── app.js                   # Express app
│   ├── server.js                # Entry point
│   └── seed.js                  # Database seeder
├── postman/
│   └── LibraryManagementSystem.postman_collection.json
├── .env
├── .env.example
└── package.json
```

---

## Setup & Installation

### Prerequisites
- Node.js v16+
- MongoDB running locally (default: `mongodb://localhost:27017`)

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` (already provided) and update if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/library_management
JWT_SECRET=library_jwt_secret_key_2024_secure
JWT_EXPIRES_IN=7d
```

### 3. Seed the database
```bash
npm run seed
```
This creates the required pre-seeded accounts:

| Role      | Email                    | Password   |
|-----------|--------------------------|------------|
| Admin     | admin@library.com        | Admin@123  |
| Librarian | librarian@library.com    | Lib@1234   |

It also inserts 5 sample books.

### 4. Start the server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

Server runs on **port 5000**: `http://localhost:5000`

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint                  | Access     | Description         |
|--------|---------------------------|------------|---------------------|
| POST   | /api/auth/register        | Public     | Register as member  |
| POST   | /api/auth/login           | Public     | Login               |
| GET    | /api/auth/profile         | All roles  | Get own profile     |
| PATCH  | /api/auth/profile         | All roles  | Update profile      |
| POST   | /api/auth/reset-password  | All roles  | Reset own password  |

### Books (`/api/books`)
| Method | Endpoint    | Access    | Description              |
|--------|-------------|-----------|--------------------------|
| GET    | /api/books  | All roles | Search & view all books  |

### Catalog Management (`/api/catalog`)
| Method | Endpoint          | Access             | Description       |
|--------|-------------------|--------------------|-------------------|
| POST   | /api/catalog      | Librarian, Admin   | Add new book      |
| PATCH  | /api/catalog/:id  | Librarian, Admin   | Update book       |
| DELETE | /api/catalog/:id  | Admin only         | Delete book       |

### Borrowing (`/api/borrow`)
| Method | Endpoint                  | Access             | Description              |
|--------|---------------------------|--------------------|--------------------------|
| POST   | /api/borrow               | Member             | Borrow a book            |
| GET    | /api/borrow               | Member, Librarian  | View borrow history      |
| PATCH  | /api/borrow/:id/return    | Member, Librarian  | Return a book            |
| PATCH  | /api/borrow/:id/renew     | Member             | Renew borrowing          |
| GET    | /api/borrow/overdue       | Librarian, Admin   | View overdue borrows     |

### Members (`/api/members`)
| Method | Endpoint                   | Access             | Description              |
|--------|----------------------------|--------------------|--------------------------|
| GET    | /api/members               | Librarian, Admin   | View all members         |
| PATCH  | /api/members/:id/status    | Admin only         | Suspend/activate member  |

---

## Authentication

All protected routes require a Bearer token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

Get your token by calling `POST /api/auth/login`.

---

## Error Responses

| Code | Meaning                |
|------|------------------------|
| 400  | Bad request / validation error |
| 401  | Unauthorized (no/invalid token) |
| 403  | Forbidden (wrong role) |
| 404  | Resource not found     |
| 500  | Internal server error  |

---

## Postman Testing

1. Open Postman → Import → select `postman/LibraryManagementSystem.postman_collection.json`
2. The collection uses variables (`base_url`, `admin_token`, etc.)
3. **Recommended flow**:
   - Run **Login — Admin** → token auto-saved
   - Run **Login — Librarian** → token auto-saved
   - Run **Register (Member)** then **Login — Member** → token auto-saved
   - Run **Add Book (Librarian)** → book_id auto-saved
   - Run **Borrow Book (Member)** → borrow_id auto-saved
   - Test all remaining endpoints
4. The **Error Cases** folder tests 401/403 responses
