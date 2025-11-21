# Trello Real-time Board

This project is a Trello-like frontend application built with Next.js and React, featuring a Node.js/Express backend that integrates with the Trello REST API for data persistence and uses WebSockets for real-time synchronization.

## Features

- **Trello-style Board:** A familiar Kanban board interface with lists and cards.
- **CRUD Operations:** Create new boards and cards. Update card titles and move them between lists. Delete cards.
- **Real-time Sync:** Changes are broadcast to all connected clients in real-time using WebSockets and Trello webhooks.
- **Drag & Drop:** Intuitively organize cards and lists with drag-and-drop functionality.
- **Modern Tech Stack:** Built with Next.js, TypeScript, Tailwind CSS, and ShadCN UI components for a polished and responsive user experience.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, ShadCN UI, dnd-kit
- **Backend:** Node.js, Express, Socket.IO
- **API:** Trello REST API
- **Real-time:** WebSockets (Socket.IO) & Trello Webhooks

## Setup and Installation

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- An account with [Trello](https://trello.com/)

### 2. Clone the Repository

```bash
git clone <repository-url>
cd <repository-directory>
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Set Up Environment Variables

You'll need to get an API Key and a Token from Trello to allow the application to interact with your Trello account.

- **Generate an API Key:**
  1. Go to [https://trello.com/power-ups/admin](https://trello.com/power-ups/admin).
  2. Click "New" to create a new Power-Up.
  3. Fill in the details (e.g., name it "My Board App").
  4. Your API Key will be generated and displayed.

- **Generate an API Token:**
  1. After generating your key, you will see a link to "Generate a Token." Click it.
  2. You can also manually navigate to the following URL, replacing `YOUR_API_KEY` with the key you just generated:
     `https://trello.com/1/authorize?expiration=never&name=My%20App&scope=read,write&response_type=token&key=YOUR_API_KEY`
  3. Click "Allow" to grant access. Your API Token will be displayed.

- **Create `.env.local` file:**
  Create a new file named `.env.local` in the root of your project and add the following variables, replacing the placeholders with your credentials.

  ```
  TRELLO_API_KEY=YOUR_API_KEY
  TRELLO_API_TOKEN=YOUR_API_TOKEN
  PUBLIC_CALLBACK_URL=
  ```
  _Note: The `PUBLIC_CALLBACK_URL` will be filled in the next step._


### 5. Expose Your Local Server with ngrok

Trello's webhooks need a publicly accessible URL to send events to. We'll use `ngrok` to create a secure tunnel to your local backend server.

- **Download and Install ngrok:** Follow the instructions at [ngrok.com/download](https://ngrok.com/download).

- **Run ngrok:** The backend server runs on port `3001`. Start ngrok with the following command:
  ```bash
  ngrok http 3001
  ```

- **Update Environment Variable:**
  1. `ngrok` will display a "Forwarding" URL (e.g., `https://random-string.ngrok-free.app`).
  2. Copy this URL and paste it as the value for `PUBLIC_CALLBACK_URL` in your `.env.local` file.
  
  Your `.env.local` should now look like this:
  ```
  TRELLO_API_KEY=YOUR_API_KEY
  TRELLO_API_TOKEN=YOUR_API_TOKEN
  PUBLIC_CALLBACK_URL=https://random-string.ngrok-free.app
  ```

## Running the Application

You need to run two processes in separate terminal windows.

1.  **Start the Backend Server:**
    ```bash
    npm run dev:server
    ```
    The server will start on `http://localhost:3001`.

2.  **Start the Frontend Application:**
    ```bash
    npm run dev
    ```
    The frontend will start on `http://localhost:9002`.

Now, open `http://localhost:9002` in your browser. Click "Add New Board" to create your first board in Trello. The default lists ("To Do", "In Progress", "Done") should appear automatically via the webhook integration.

## How It Works

- **Frontend:** The Next.js/React application provides the user interface. When a user performs an action (like creating a card), it sends a request to the backend API.
- **Backend:** The Node.js/Express server receives requests from the frontend, calls the corresponding Trello API to persist the change, and handles webhook setup.
- **Webhooks & WebSockets:** When a change occurs in Trello (either through the app or directly on Trello.com), Trello sends a notification to the backend's webhook URL. The backend server then broadcasts this event via Socket.IO to all connected frontend clients, ensuring all users see the update in real-time.
# Trello-Realtime-Board
