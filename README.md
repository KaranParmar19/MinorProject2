# Anonymous Confession Wall

A full-stack web application that allows users to share anonymous confessions safely with the community. Users can sign up manually or using their Google accounts. Once logged in, they can post confessions, react to them, and even edit or delete them using a secret code.

## Features

- **Authentication**: Supports both manual Email/Password signups and Google OAuth integration.
- **Anonymous Posting**: Share thoughts anonymously with the community.
- **Secret Codes**: Secure your confessions with a secret code to allow for future editing or deletion.
- **Reactions**: React to confessions using Like, Love, and Laugh emojis.
- **Real-time Feed**: The confession feed auto-refreshes to show the latest entries.
- **Responsive Design**: Mobile-friendly UI built with modern CSS.

## Screenshots
| Login Area | Feed Area |
| --- | --- |
| ![Welcome Login Area](screenshots/login1.png) | ![Confession Feed](screenshots/feed.png) |
| ![Manual Login/Signup](screenshots/login2.png) | ![Post Confession](screenshots/post.png) |

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ORM)
- **Authentication**: Passport.js (Local Strategy & Google OAuth 2.0)
- **Security**: bcryptjs (Password hashing), express-session (Session management)

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) installed
- [MongoDB](https://www.mongodb.com/try/download/community) installed and running locally (or a MongoDB Atlas URI)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/KaranParmar19/MinorProject2.git
   cd MinorProject2
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Environment Variables**
   Create a `.env` file in the `backend` directory with the following variables:
   ```env
   PORT=8000
   MONGODB_URI=mongodb://localhost:27017/confession-wall
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_CALLBACK_URL=http://localhost:8000/auth/google/callback
   SESSION_SECRET=your_secret_key_here
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```
   *Replace `your_google_client_id` and `your_google_client_secret` with your actual Google OAuth credentials if you want Google Sign-In to work.*

4. **Frontend Configuration**
   In `frontend/js/config.js`, ensure the variables match your setup:
   ```javascript
   const API_URL = 'http://localhost:8000';
   const GOOGLE_CLIENT_ID = 'your_google_client_id'; // Must match backend
   ```

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   *The server will start on `http://localhost:8000`.*

2. **Start the Frontend Server**
   Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   npx serve -l 3000
   ```
   *The frontend will be available at `http://localhost:3000`.*

---

## Project Structure

```
MinorProject2/
├── backend/
│   ├── config/          # Database and Passport config
│   ├── controllers/     # Route logic (Auth, Confessions)
│   ├── models/          # Mongoose Schemas (User, Confession)
│   ├── routes/          # API endpoints
│   ├── server.js        # Entry point
│   └── .env             # Environment variables
└── frontend/
    ├── css/
    │   └── style.css    # UI styling
    ├── js/
    │   ├── api.js       # Fetch wrappers
    │   ├── app.js       # Application logic and event listeners
    │   └── config.js    # Frontend configuration
    └── index.html       # Main HTML file
```

## License
MIT License
