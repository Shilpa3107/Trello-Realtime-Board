# **App Name**: Trello Realtime Board

## Core Features:

- Real-time Board Display: Display Trello boards, lists, and cards in a React frontend with real-time updates via WebSockets.
- Add Task: Create new cards in Trello lists via the Trello API, triggered by frontend actions.
- Update Task: Update existing Trello cards (title, description, list) via the Trello API.
- Delete Task: Delete Trello cards via the Trello API when a user removes a card in the app.
- Create Board: Create new Trello boards via the Trello API, initiated from the app.
- Real-time Synchronization: Use WebSockets to broadcast Trello webhook events to all connected clients for real-time updates.
- Webhook Integration: Handle Trello webhooks to detect board changes and propagate them to clients through WebSocket messages.

## Style Guidelines:

- Primary color: Slate blue (#708090) for a calm and organized feel.
- Background color: Light gray (#F0F8FF), providing a clean and unobtrusive backdrop.
- Accent color: Coral (#FF7F50) to draw attention to interactive elements.
- Body and headline font: 'Inter' sans-serif, for a clean, modern, readable interface.
- Simple, consistent icons to represent different actions and statuses.
- Clear, Kanban-style layout with drag-and-drop functionality for tasks.
- Subtle animations for task updates and transitions to provide smooth user experience.