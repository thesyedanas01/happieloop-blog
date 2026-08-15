# HappieLoop Blog Platform

A modern, full-stack blogging platform built with **Node.js**, **Express**, **MongoDB Atlas (Mongoose)**, and a dark-mode glassmorphism **Vanilla JavaScript SPA** frontend.

---

## ✨ Features

- **User Authentication**: Secure JWT-based registration & login with password hashing via `bcryptjs`.
- **Blog Post CRUD**: Create, read, edit, and delete blog posts with auto-generated slugs and reading time estimates.
- **Commenting System**: Users can comment on any post, view discussions, and author-delete comments.
- **User Profiles**: View author profiles showing authored posts, comment history, and customizable bios/avatars.
- **Modern UI / UX**: Glassmorphic dark theme, responsive layout, animated mesh backgrounds, and toast notifications.
- **Security Hardened**: Protected with `helmet`, `cors`, and `express-rate-limit`.

---

## 📁 Project Structure

```
happieloop-task2/
├── render.yaml              # Render blueprint config
├── package.json             # Dependencies & scripts
├── .env                     # Environment variables (MongoDB Atlas URI, JWT Secret)
├── .gitignore
├── src/
│   ├── server.js            # Express server entry point & static SPA host
│   ├── seed.js              # Database seed script with sample users/posts/comments
│   ├── config/
│   │   └── database.js      # MongoDB connection configuration
│   ├── models/
│   │   ├── User.js          # User schema & bcrypt methods
│   │   ├── Post.js          # Blog post schema & slug generator
│   │   └── Comment.js       # Comment schema with post/user relations
│   ├── middleware/
│   │   └── auth.js          # JWT verification & optional auth middleware
│   └── routes/
│       ├── auth.js          # POST /register, POST /login, GET /me
│       ├── posts.js         # GET, POST, PUT, DELETE posts
│       ├── comments.js      # GET, POST, DELETE comments
│       └── users.js         # GET user profile, PUT user profile
└── public/
    ├── index.html           # SPA root HTML
    ├── css/
    │   └── styles.css       # Glassmorphism dark-mode styles
    └── js/
        ├── api.js           # API request client
        ├── auth.js          # LocalStorage auth management
        ├── app.js           # SPA hash router & toast notifications
        └── pages/
            ├── home.js      # Feed & Hero
            ├── login.js     # Sign in form
            ├── register.js  # Registration form
            ├── post.js      # Post view & comments
            ├── editor.js    # Create & edit post
            └── profile.js   # Author profile & settings
```

---

## 🚀 Getting Started

### 1. Configure MongoDB Atlas Connection

1. Log into your [MongoDB Atlas Dashboard](https://cloud.mongodb.com/).
2. Create a free cluster (M0) if you don't already have one.
3. In **Database Access**, create a database user and password.
4. In **Network Access**, allow access from anywhere (`0.0.0.0/0`).
5. Click **Connect** → **Drivers (Node.js)** and copy your connection string.
6. Open `.env` and replace `MONGODB_URI` with your connection string:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/blogplatform?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Seed Sample Data (Optional)

Populate the database with test users, sample posts, and comments:

```bash
npm run seed
```

**Sample Accounts Created by Seed:**
- `alex@example.com` / `password123`
- `sarah@example.com` / `password123`
- `mike@example.com` / `password123`

---

### 4. Run the Application

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Open your browser and visit: **`http://localhost:3000`**

---

## 🌐 Deploying to Render

1. Push your repository to **GitHub** or **GitLab**.
2. Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** → **Web Service**.
3. Connect your repository.
4. Configure the service settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   - `MONGODB_URI` = *(Your MongoDB Atlas connection string)*
   - `JWT_SECRET` = *(Any secure random string)*
   - `NODE_ENV` = `production`
6. Click **Create Web Service**. Render will build and deploy your live blogging platform with a free public URL!
