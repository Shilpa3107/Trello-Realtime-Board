import type { ListType, CardType } from './types';

export const initialLists: ListType[] = [
  { id: 'todo', title: 'Todo' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export const initialCards: CardType[] = [
  { id: '1', listId: 'todo', title: 'Setup project structure and dependencies' },
  { id: '2', listId: 'todo', title: 'Build static UI components for board, list, and card' },
  { id: '3', listId: 'todo', title: 'Implement Trello API call simulations' },
  { id: '4', listId: 'in-progress', title: 'Develop backend WebSocket server' },
  { id: '5', listId: 'in-progress', title: 'Configure Trello webhooks for real-time updates' },
  { id: '6', listId: 'done', title: 'Create project documentation (README)' },
  { id: '7', listId: 'done', title: 'Record a short demo video of the application' },
  { id: '8', listId: 'todo', title: 'Add drag and drop functionality for cards and lists' },
];
