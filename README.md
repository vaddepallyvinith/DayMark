# Daymark — Task Planner

Daymark is a responsive task-planning application built to help people organize everyday work. Users can create tasks, add useful details, track progress, and find tasks quickly using search and filters.

## Project highlights

- Create and edit tasks with notes, categories, priorities, and due dates.
- Mark tasks as complete or return them to the active list.
- Search tasks by title, notes, or category.
- Filter tasks by status or category.
- Review task totals and completion progress.
- Delete tasks with a confirmation step.
- Use the application on desktop and mobile screens.
- Save task data in MongoDB through a REST API.
- Validate task input and show helpful error messages.

## Technologies

- **Frontend:** React 18, Vite, and Lucide React icons
- **Backend:** Node.js and Express
- **Database:** MongoDB with Mongoose
- **Testing:** Node.js built-in test runner (`node:test`)

## How the application works

The React client displays the task planner and collects user input. Its API helper sends requests to the Express server. The server validates each request and uses the Mongoose task model to read or save data in MongoDB.

Main parts of the project:

- `client/src/App.jsx` — page state, task filters, and task actions
- `client/src/components/` — task form and task list item components
- `client/src/api.js` — browser requests to the API
- `server/src/routes/tasks.js` — task API endpoints
- `server/src/utils/validateTask.js` — input validation
- `server/src/models/Task.js` — task fields and MongoDB rules
- `server/src/middleware/` — consistent API error responses

## Requirements

Install Node.js 20.19 or newer and npm. The application also needs MongoDB running locally or a MongoDB Atlas connection string.

## Install and run

From the project directory, install dependencies and create local environment files:

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Open `server/.env` and set `MONGODB_URI` to your MongoDB connection string. The example value is `mongodb://127.0.0.1:27017/daymark`. Make sure MongoDB is running before starting the application.

Start the client and API together with `npm run dev`. Open the Vite address shown in the terminal, usually `http://localhost:5173`. The API uses `http://localhost:5001`; its health check is at `/api/health`.

## Screenshots

The screenshots show the planner with sample tasks on both desktop and mobile layouts. The sample tasks are for demonstration and are not added automatically during installation.

### Desktop

![Daymark desktop task planner](screenshots/daymark-desktop.png)

### Mobile

![Daymark mobile task planner](screenshots/daymark-mobile.png)

## Using Daymark

1. Enter a task title and, if useful, add notes, a category, a priority, or a due date.
2. Select **Add task** to save it.
3. Use the status options to view all, active, or completed tasks.
4. Search by text or choose a category to narrow the list.
5. Use the task controls to edit, complete, or delete an item.

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check whether the API is running |
| `GET` | `/api/tasks` | List tasks, with optional status and category filters |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Task titles are required and limited to 120 characters. Notes can be up to 500 characters. Available categories are Personal, Work, Health, Learning, and Other; priorities are Low, Medium, and High.

## Tests and production build

Run the automated tests with `npm test` and create a production frontend build with `npm run build`. The tests cover task validation and the API's create, list, update, filter, and delete workflows. They use a test model rather than a live MongoDB database, so verify persistence separately by creating a task in the running app and refreshing the page.

## AI development experience: Code0

I used Code0 as a coding assistant to understand the project, review validation, and consider improvements. I checked its recommendations against the source code and test results rather than applying suggestions without review.

1. **Understand the application flow:** Asked Code0 to trace task creation from the React interface through the API client and Express route to the MongoDB model. I checked the same path in the project files.
2. **Review validation:** Asked Code0 to identify edge cases for task creation and updates. I compared its suggestions with the validator and ran the automated tests.
3. **Consider a keyboard improvement:** Code0 suggested submitting the task form with Enter. This remains a proposed improvement; it was not included because it was not implemented and browser-tested for this version.
4. **Review database errors:** Code0 suggested returning MongoDB error details to API clients. I did not adopt this suggestion because raw database details should not be exposed to users.

This review process helped me understand the code flow, check existing behavior, and make informed decisions about which suggestions were appropriate.
