'use server';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import bodyParser from 'body-parser';
import cors from 'cors';
import axios from 'axios';
import 'dotenv/config';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(bodyParser.json());

const TRELLO_API_KEY = process.env.TRELLO_API_KEY;
const TRELLO_API_TOKEN = process.env.TRELLO_API_TOKEN;
const TRELLO_API_URL = 'https://api.trello.com/1';

app.use((req, res, next) => {
  if (req.method === 'HEAD') {
    return res.sendStatus(200);
  }
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
  if (Object.keys(req.body).length > 0) {
    console.log('Body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

app.post('/api/tasks', async (req, res) => {
  const { listId, name, desc } = req.body;
  if (!listId || !name) {
    return res.status(400).json({ message: 'Missing listId or name' });
  }

  try {
    const response = await axios.post(`${TRELLO_API_URL}/cards`, null, {
      params: {
        idList: listId,
        name,
        desc,
        key: TRELLO_API_KEY,
        token: TRELLO_API_TOKEN,
      }
    });
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error('Trello API Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to create card in Trello', error: error.response?.data });
  }
});

app.put('/api/tasks/:cardId', async (req, res) => {
  const { cardId } = req.params;

  try {
    const response = await axios.put(`${TRELLO_API_URL}/cards/${cardId}`, null, {
      params: {
        ...req.body,
        key: TRELLO_API_KEY,
        token: TRELLO_API_TOKEN,
      }
    });
    res.json(response.data);
  } catch (error: any) => {
    console.error('Trello API Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to update card in Trello', error: error.response?.data });
  }
});

app.delete('/api/tasks/:cardId', async (req, res) => {
  const { cardId } = req.params;

  try {
    const response = await axios.delete(`${TRELLO_API_URL}/cards/${cardId}`, {
      params: {
        key: TRELLO_API_KEY,
        token: TRELLO_API_TOKEN,
      }
    });
    res.json(response.data);
  } catch (error: any) {
    console.error('Trello API Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to delete card in Trello', error: error.response?.data });
  }
});

app.post('/api/boards', async (req, res) => {
  const { name, defaultLists = true } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'Missing board name' });
  }

  try {
    const response = await axios.post(`${TRELLO_API_URL}/boards/`, null, {
       params: {
        name,
        defaultLists,
        key: TRELLO_API_KEY,
        token: TRELLO_API_TOKEN,
      }
    });
    res.status(201).json(response.data);
  } catch (error: any) {
    console.error('Trello API Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Failed to create board in Trello', error: error.response?.data });
  }
});


app.post('/api/webhook', (req, res) => {
  console.log('Webhook received!');
  console.log(JSON.stringify(req.body, null, 2));
  io.emit('trello_event', req.body);
  res.status(200).send('OK');
});

app.head('/api/webhook', (req, res) => {
  res.status(200).send('OK');
});


io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('A client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
