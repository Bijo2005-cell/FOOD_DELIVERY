# Daiz Delivery - Project Report

## 1. Executive Summary
**Daiz Delivery** is a comprehensive, multi-tenant food delivery platform built on the MERN stack (MongoDB, Express.js, React, Node.js). It is designed to connect Customers, Restaurants, and Delivery Agents in a seamless ecosystem. The application features a premium, responsive user interface and a robust backend API.

## 2. Technology Stack

### Frontend
*   **Framework**: React 19 (via Vite 7)
*   **Styling**: Tailwind CSS, Tailwind Merge, CLSX
*   **Animations**: Framer Motion, CSS Keyframes
*   **Routing**: React Router DOM (v6) with Role-Based Protection
*   **State Management**: React Context API (`AuthContext`, `CartContext`)
*   **HTTP Client**: Axios (configured with interceptors)
*   **Icons**: Lucide React, React Icons

### Backend
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Security**: Helmet, CORS, XSS-Clean, HPP
*   **Authentication**: JWT (JSON Web Tokens), BCrypt.js
*   **Real-time Communication**: Socket.io
*   **File Uploads**: Multer
*   **Templating/Email**: Nodemailer

### Database
*   **Database**: MongoDB (NoSQL)
*   **ODM**: Mongoose

## 3. Architecture & Project Structure

The project follows a standard **Client-Server architecture** where the frontend (Vite) and backend (Express) run as separate processes during development but are integrated via proxy.

### Directory Structure
```
root/
├── controllers/      # Business logic for API endpoints
├── models/           # Mongoose schemas (Database definition)
├── routes/           # API route definitions
├── middleware/       # Auth handling, error handling, upload configs
├── config/           # Database connection and environment setup
├── server.js         # Backend entry point
├── src/              # Frontend React application
│   ├── components/   # Reusable UI components
│   ├── pages/        # Main view components (Dashboards)
│   ├── context/      # Global state providers
│   ├── services/     # API integration (Axios instance)
│   ├── assets/       # Static images
│   ├── App.jsx       # Main component & Routing configuration
│   └── main.jsx      # React entry point
└── uploads/          # Directory for stored images
```

## 4. Key Components & Features

### 4.1 User Roles & Authentication
The system supports four distinct user roles, managed via the `User` model:
*   **Customer**: Can browse menus, place orders, and track deliveries.
*   **Restaurant**: Can manage food items, view orders, and update restaurant details.
*   **Delivery**: Can view assigned orders and update delivery status.
*   **Admin**: Full system access (managed via `AdminDashboard`).

**Security Implementation**:
*   Passwords are hashed using `bcrypt` before saving.
*   JWTs are issued upon login and required for protected routes.
*   `ProtectedRoute` component in frontend ensures users only access authorized pages.

### 4.2 Core Features
*   **Restaurant & Menu Management**: Restaurants can add, edit, and delete food items. Images are handled via `multer`.
*   **Order System**:
    *   Customers place orders (Model: `Order`) which track status (Pending -> Preparing -> Ready -> Out -> Delivered).
    *   Orders are linked to specific users and restaurants.
*   **Shopping Cart**: Client-side cart management with `CartContext`, persisted to LocalStorage/Backend.
*   **Real-time Tracking**: `OrderTracking.jsx` aims to provide status updates to users.
*   **Search & Filtering**: Frontend filtering for menu items.

### 5. Database Schema (Models)
*   **User**: `username`, `email`, `password`, `role`, `phone`.
*   **Restaurant**: `name`, `address`, `rating`.
*   **Food**: `title`, `description`, `price`, `imageUrl`, `restaurantId`.
*   **Order**: `userId`, `restaurantId`, `items`, `totalAmount`, `status`, `deliveryAgentId`.
*   **Review**: `userId`, `restaurantId`, `rating`, `comment`.
*   **DriverPayout**: Tracks earnings for delivery agents.

## 6. Installation & Execution

### Prerequisites
*   Node.js & npm installed.
*   MongoDB instance (local or Atlas).

### Setup Steps
1.  **Environment Variables**: Create a `.env` file in the root directory.
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    ```
2.  **Install Dependencies**:
    ```bash
    npm install
    ```
3.  **Run Development Server**:
    ```bash
    npm run dev
    ```
    *   This command typically runs `vite` for the frontend.
    *   You likely need to run the backend separately with `npm run server:dev` or `npm start` in a parallel terminal, unless `concurrently` is configured.
    *(Note: `package.json` scripts show `dev` runs `vite` and `server` runs `node server.js`).*

## 7. Recommendations
*   **Concurrent Execution**: Add a script to run both client and server with one command (e.g., using `concurrently`).
*   **Environment Logic**: Ensure `.env` is properly loaded for both frontend (via `import.meta.env`) and backend (`process.env`).
*   **Validation**: Enhance backend validation using `express-validator` to ensure data integrity.
