# Longmao Account Management System

## 🛠 Tech Stack
- **Frontend**: React + Vite + WindiCSS
- **Backend**: Vanilla PHP 8.2 (MVC)
- **Database**: MySQL 8.0
- **Containerization**: Docker + Docker Compose

## 🚀 How to Run
1. Ensure Docker Desktop is running.
2. In the project root, run:
   ```bash
   docker compose up --build
   ```
3. Wait for containers to start.

## 🔗 Services
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:8000
- **Database**: localhost:3306 (user: root / pass: root)

## 🧪 Test Accounts
- **Admin**: `admin` / `123456`
- **Test User**: `test` / `123456`

## 📖 API Usage
To query an account status, send a POST request to `/api/query_account`:
```bash
curl -X POST http://localhost:8000/api/query_account \
     -H "Content-Type: application/json" \
     -d '{"api_key": "YOUR_API_KEY"}'
```