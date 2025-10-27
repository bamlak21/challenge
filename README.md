# Challenge API

A Node.js REST API for tracking user progress in educational lessons with offline caching capabilities.

## Features

- **User Management**: Create and manage user accounts
- **Progress Tracking**: Record and retrieve user lesson progress with scores
- **Offline Caching**: Automatically cache requests when database operations fail
- **Data Synchronization**: Sync cached offline data back to the database
- **API Documentation**: Interactive Swagger UI documentation
- **SQLite Database**: Lightweight, file-based database for data persistence

## Tech Stack

- **Runtime**: Node.js with ES modules
- **Framework**: Express.js
- **Database**: SQLite with better-sqlite3
- **Documentation**: Swagger/OpenAPI 3.0
- **Development**: Nodemon for hot reloading

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd challenge
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`.

## Usage

### API Documentation

Access the interactive API documentation at:

```
http://localhost:3000/api-docs
```

### API Endpoints

#### Users

- **POST /users**
  - Create a new user
  - Body: `{ "name": "string" }`
  - Response: `{ "id": number, "name": "string" }`

#### Progress

- **POST /progress**

  - Save user progress for a lesson
  - Body: `{ "user_id": number, "lesson": "string", "score": number }`
  - Response: `{ "id": number, "user_id": number, "lesson": "string", "score": number }`

- **GET /progress**
  - Retrieve all progress records with user names
  - Response: Array of `{ "id": number, "name": "string", "lesson": "string", "score": number }`

#### Synchronization

- **POST /sync**
  - Sync cached offline data to the database
  - Response: `{ "message": "✅ Offline cache synced successfully" }`

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);
```

### Progress Table

```sql
CREATE TABLE progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  lesson TEXT NOT NULL,
  score REAL NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Offline Caching

The API includes automatic offline caching functionality:

- When database operations fail (e.g., due to connectivity issues), requests are cached locally in `offline-cache.json`
- Cached requests can be synchronized back to the database using the `/sync` endpoint
- Supports caching for both user creation and progress tracking operations

### Cache File Structure

```json
[
  {
    "type": "user",
    "payload": { "name": "Amina" }
  },
  {
    "type": "progress",
    "payload": { "user_id": 1, "lesson": "Math 1", "score": 90 }
  }
]
```

## Development

### Scripts

- `npm run dev`: Start development server with hot reloading

### Project Structure

```
challenge/
├── server.js          # Main Express server and API routes
├── db.js              # Database setup and schema
├── offlineCache.js    # Offline caching functionality
├── swaggerConfig.js   # Swagger/OpenAPI configuration
├── package.json       # Dependencies and scripts
├── data.db            # SQLite database file
└── offline-cache.json # Cached offline requests (created dynamically)
```

### Error Handling

The API includes basic error handling:

- Validation for required fields
- Automatic fallback to offline caching on database errors
- HTTP status codes for different scenarios (200, 201, 202, 400)
