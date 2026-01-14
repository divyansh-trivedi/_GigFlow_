# MiniMarket - Freelance Marketplace

A full-stack MERN (MongoDB, Express, React, Node.js) freelance marketplace platform. This application allows clients to post gigs and freelancers to bid on them, featuring real-time updates and secure atomic transactions for hiring.

## 🚀 Features

### Core Functionality
-   **Authentication**: Secure JWT-based auth with HttpOnly cookies.
-   **Gig Management**: Clients can post, manage, and track gigs.
-   **Bidding System**: Freelancers can place bids with proposals and pricing.
-   **Real-time Updates**: Socket.io integration for instant notifications on new gigs and bids.
-   **Dashboard**: Comprehensive timeline-based dashboard for both clients and freelancers.

### Advanced Features
-   **Atomic Hiring Logic**: Uses MongoDB Transactions (ACID) to prevent race conditions. If two users try to hire for the same gig simultaneously, the system ensures only one succeeds.
-   **Workflow-Driven UI**: Modern split-view layout, step-based forms, and dark-themed professional design.
-   **Interactive UI**: Optimistic UI updates, skeleton loading states, and responsive sidebar navigation.

## 🛠 Tech Stack

-   **Frontend**: React.js (Vite), Tailwind CSS, Context API.
-   **Backend**: Node.js, Express.js.
-   **Database**: MongoDB Atlas (with Multi-Document Transaction support).
-   **Real-time**: Socket.io.
-   **Authentication**: JSON Web Tokens (JWT), bcryptjs.

## 📂 Project Structure

```
/client             # React Frontend
  /src
    /components     # Reusable UI & Layout components
    /context        # Auth & Socket Context providers
    /pages          # Application pages (Home, Dashboard, etc.)
    /services       # API axios instance
/server             # Node.js Backend
  /controllers      # Request logic
  /models           # Mongoose schemas
  /routes           # API routes
  /socket           # Socket.io handlers
```

## 🔧 Environment Setup

### Prerequisites
-   Node.js (v16+)
-   MongoDB Atlas Cluster (Required for Transactions)

### 1. Server Setup

Create a `.env` file in the `server` directory:

```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/freelance-db
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 2. Client Setup

No `.env` is required for the client by default as it proxies requests or points to localhost:5001, but you can configure the API URL in `client/src/services/api.js` if needed.

## 🚀 Running the App

1.  **Install Dependencies**:
    ```bash
    # Server
    cd server
    npm install

    # Client
    cd ../client
    npm install
    ```

2.  **Start Development Servers**:

    Open two terminals:

    Terminal 1 (Server):
    ```bash
    cd server
    npm run dev
    ```

    Terminal 2 (Client):
    ```bash
    cd client
    npm run dev
    ```

3.  Access the app at `http://localhost:5173`


