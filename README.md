# Task API

A REST API for creating, reading, updating, deleting, and filtering tasks. The server uses Express and Mongoose, with MongoDB for persistent storage.

## Requirements

- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB Atlas cluster
- Postman (or another HTTP client)

## 1. Install and start MongoDB

For local development on Windows:

1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community). In the installer, choose to install MongoDB as a Windows service so it can run locally.
2. Optionally install [MongoDB Compass](https://www.mongodb.com/try/download/compass) to view and manage databases through a graphical interface.
3. Start the MongoDB service if it is not already running, then connect from Compass using:

```text
mongodb://127.0.0.1:27017
```

In Compass, select **Create Database**, enter `task_manager` as the database name and `tasks` as the collection name. Alternatively, using `mongosh`:

```javascript
use task_manager
db.createCollection("tasks")
```

MongoDB can also create the database and collection automatically when the app first saves a task.

## 2. Configure the MongoDB connection

Create or update `server/.env` (do not commit this file or share credentials):

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/task_manager
PORT=5000
```

For MongoDB Atlas, use the connection string provided by Atlas and include the database name `task_manager`. Replace any username, password, and cluster placeholders with your own values; URL-encode special characters in credentials.

The server loads `server/.env`, connects through Mongoose, and starts listening only after the database connection succeeds.

## 3. Install dependencies and run the server

From the project root, run:

```powershell
cd server
npm install
npm run dev
```

The API is available at `http://localhost:5000`. A successful startup prints a MongoDB connection message and the server URL. To run without Nodemon, use `npm start`.

## 4. Task data model

MongoDB stores task documents in the `tasks` collection. Mongoose generates the unique `_id` ObjectId; clients should not send an `id` when creating a task.

| Field | Type | Required | Behavior |
| --- | --- | --- | --- |
| `_id` | ObjectId | Generated | Unique MongoDB document identifier |
| `title` | String | Yes | Trimmed; maximum 100 characters |
| `description` | String | No | Optional task details |
| `isCompleted` | Boolean | No | Defaults to `false` |
| `dueDate` | Date | No | Optional; send as an ISO 8601 timestamp |
| `createdAt` | Date | Generated | Added by Mongoose timestamps |
| `updatedAt` | Date | Generated | Added and updated by Mongoose timestamps |

## 5. Use the API in Postman

Create requests using the following base URL:

```text
http://localhost:5000
```

For JSON request bodies, choose **Body → raw → JSON** in Postman. The saved request definitions are in `postman/collections/Task API/`.

### Create tasks

`POST /api/tasks` creates one task. The endpoint also accepts an array to create several tasks in one request.

```json
[
  {
    "title": "Complete project report",
    "description": "Write and review the final report",
    "isCompleted": true,
    "dueDate": "2026-12-15T17:00:00.000Z"
  },
  {
    "title": "Study database concepts",
    "description": "Review MongoDB queries and data modeling",
    "isCompleted": false
  }
]
```

Expected success status: `201 Created`. The response contains the saved task document(s), including generated `_id` values.

### Read all tasks

`GET /api/tasks`

No body is required. Returns all tasks, newest first, with status `200 OK`.

### Filter by completion

`GET /api/tasks?completed=true` returns completed tasks.

`GET /api/tasks?completed=false` returns incomplete tasks. The query parameter is optional; if supplied, it must be `true` or `false`.

### Read one task

`GET /api/tasks/:id`

Replace `:id` with the task's `_id`, for example:

```text
GET http://localhost:5000/api/tasks/6b1a7270117944ada4c77371
```

### Update a task

`PUT /api/tasks/:id`

Send the task fields to update as JSON. For example:

```json
{
  "description": "Updated task description"
}
```

### Delete a task

`DELETE /api/tasks/:id`

Replace `:id` with the task's `_id`. A successful deletion returns `204 No Content`.

## 6. Middleware and error handling

- `express.json()` parses incoming JSON request bodies before the API routes.
- Invalid task IDs and task validation errors return `400 Bad Request`; missing tasks return `404 Not Found`.
- Unexpected errors are logged in the server console and return `500 Internal server error` to the client without sending the stack trace.
- If MongoDB is unavailable at startup, the server logs the connection error and exits instead of starting without persistence.

## Troubleshooting

- **Cannot connect to MongoDB:** Confirm the local MongoDB service is running, or verify the Atlas URI and network access settings.
- **Postman cannot connect:** Confirm `npm run dev` is running and use the same port shown in the server terminal.
- **POST returns an error:** Check that the request body is valid JSON and every task has a non-empty `title` of at most 100 characters.
- **Compass shows no tasks:** Confirm Compass is connected to the database named in `MONGO_URI`, open the `tasks` collection, and refresh. `GET /api/tasks` can also confirm what the running API reads.
