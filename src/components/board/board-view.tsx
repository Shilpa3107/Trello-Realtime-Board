
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
} from '@dnd-kit/core';
import { SortableContext, arrayMove } from '@dnd-kit/sortable';
import { PlusCircle } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import axios from 'axios';

import type { Id, ListType, CardType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { BoardColumn } from './board-column';
import { CardItem } from './card-item';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const API_URL = 'http://localhost:3001';

export function BoardView() {
  const [lists, setLists] = useState<ListType[]>([]);
  const listsId = useMemo(() => lists.map((list) => list.id), [lists]);
  const [cards, setCards] = useState<CardType[]>([]);
  const { toast } = useToast();

  const [activeList, setActiveList] = useState<ListType | null>(null);
  const [activeCard, setActiveCard] = useState<CardType | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
    useSensor(KeyboardSensor)
  );
  
  useEffect(() => {
    // Since we can't get an initial board, let's allow creating one.
    if (lists.length === 0) {
      toast({ title: "Welcome!", description: "Create a new board to get started." });
    }
  }, [lists.length, toast]);


  useEffect(() => {
    const socket: Socket = io(API_URL);

    socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      toast({ title: "Real-time sync enabled", description: "Connected to WebSocket server." });
    });

    socket.on('trello_event', (event) => {
      console.log('Received Trello event:', event);
      const { action } = event;
      
      if (action.type === 'createCard') {
          const newCard: CardType = {
              id: action.data.card.id,
              listId: action.data.list.id,
              title: action.data.card.name,
          };
          setCards(c => [...c, newCard]);
          toast({ title: "New Card Added Remotely" });
      }

      if (action.type === 'updateCard') {
        // Card moved lists or content updated
        if (action.data.listAfter) {
            const updatedCard: CardType = {
                id: action.data.card.id,
                listId: action.data.listAfter.id,
                title: action.data.card.name,
            };
             setCards(cards => cards.map(c => c.id === updatedCard.id ? updatedCard : c));
             toast({ title: `Card moved to "${action.data.listAfter.name}"` });
        } else {
            const updatedCard: CardType = {
                id: action.data.card.id,
                listId: action.data.card.idList,
                title: action.data.card.name,
            };
            setCards(cards => cards.map(c => c.id === updatedCard.id ? updatedCard : c));
            toast({ title: "Card Updated Remotely" });
        }
      }

      if (action.type === 'deleteCard' || (action.type === 'updateCard' && action.data.card.closed)) {
        const cardId = action.data.card.id;
        setCards(cards => cards.filter(c => c.id !== cardId));
        toast({ title: "Card Deleted Remotely", variant: 'destructive' });
      }

      if(action.type === 'addListToBoard' || action.type === 'createList') {
        const newList = {
            id: action.data.list.id,
            title: action.data.list.name
        }
        setLists(lists => [...lists, newList]);
        toast({ title: "New List Added Remotely" });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [toast]);


  async function createBoard() {
    try {
      const boardName = `My New Board ${Date.now()}`;
      const response = await axios.post(`${API_URL}/api/boards`, { name: boardName });
      const newBoard = response.data;
      
      // Trello creates default lists. We'll set the board name and clear existing lists/cards.
      // A full implementation would fetch the lists for the new board.
      setLists([]);
      setCards([]);
      toast({ title: 'Board Created', description: `Board "${newBoard.name}" created in Trello. The default lists should appear shortly via webhook.` });

    } catch (error) {
      console.error(error);
      toast({ title: 'Error creating board', variant: 'destructive' });
    }
  }

  function deleteList(id: Id) {
    // Deleting lists via API is complex (archiving), so we'll omit for this assignment
    // and just remove it from the UI.
    const filteredLists = lists.filter((list) => list.id !== id);
    setLists(filteredLists);
    setCards(cards.filter(c => c.listId !== id));
    toast({ title: 'List Removed (from UI)', variant: 'destructive' });
  }

  function updateList(id: Id, title: string) {
    // Trello API for updating list title is PUT /1/lists/{id}
    // We will just update locally for this assignment to keep it simple.
    const newLists = lists.map((list) => {
      if (list.id !== id) return list;
      return { ...list, title };
    });
    setLists(newLists);
    toast({ title: 'List Title Updated (locally)' });
  }

  async function createCard(listId: Id) {
    const newCardTitle = `New Card`;
    try {
      const response = await axios.post(`${API_URL}/api/tasks`, {
        listId,
        name: newCardTitle,
      });
      const newCard: CardType = {
        id: response.data.id,
        listId: response.data.idList,
        title: response.data.name,
      };
      setCards([...cards, newCard]);
      toast({ title: 'Card Created', description: `New card added to list.` });
    } catch (error) {
      console.error(error);
      toast({ title: 'Error creating card', variant: 'destructive' });
    }
  }

  async function deleteCard(id: Id) {
    try {
      await axios.delete(`${API_URL}/api/tasks/${id}`);
      setCards(cards.filter((card) => card.id !== id));
      toast({ title: 'Card Deleted', variant: 'destructive' });
    } catch (error) {
      console.error(error);
      toast({ title: 'Error deleting card', variant: 'destructive' });
    }
  }

  async function updateCard(id: Id, title: string, listId?: Id) {
     try {
      const payload: { name: string, idList?: Id } = { name: title };
      if (listId) {
        payload.idList = listId;
      }
      
      const response = await axios.put(`${API_URL}/api/tasks/${id}`, payload);

      const updatedCard: CardType = {
        id: response.data.id,
        listId: response.data.idList,
        title: response.data.name,
      };
      
      setCards(cards.map((card) => (card.id === id ? updatedCard : card)));
      if(!listId) toast({ title: 'Card Updated' });

    } catch (error) {
      console.error(error);
      toast({ title: 'Error updating card', variant: 'destructive' });
    }
  }

  function onDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === "List") {
      setActiveList(event.active.data.current.list);
      return;
    }
    if (event.active.data.current?.type === "Card") {
      setActiveCard(event.active.data.current.card);
      return;
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveList(null);
    setActiveCard(null);

    const { active, over } = event;
    if (!over) return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveAList = active.data.current?.type === "List";
    if (isActiveAList) {
      setLists((lists) => {
        const activeListIndex = lists.findIndex((list) => list.id === activeId);
        const overListIndex = lists.findIndex((list) => list.id === overId);
        toast({ title: "List Moved (locally)" });
        // In a real app, you would also call an API to update the list position in Trello.
        return arrayMove(lists, activeListIndex, overListIndex);
      });
    }
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isActiveACard = active.data.current?.type === "Card";
    const isOverACard = over.data.current?.type === "Card";

    if (isActiveACard && isOverACard) {
        const activeIndex = cards.findIndex((c) => c.id === activeId);
        const overIndex = cards.findIndex((c) => c.id === overId);
        const activeCard = cards[activeIndex];
        const overCard = cards[overIndex];
        
        if (activeCard && overCard && activeCard.listId !== overCard.listId) {
            activeCard.listId = overCard.listId;
            updateCard(activeId, activeCard.title, overCard.listId);
            setCards((cards) => {
                const newCards = arrayMove(cards, activeIndex, overIndex);
                return newCards;
            });
        }
    }
    
    const isOverAList = over.data.current?.type === "List";
    if (isActiveACard && isOverAList) {
        const activeIndex = cards.findIndex((c) => c.id === activeId);
        const activeCard = cards[activeIndex];
        if(activeCard && activeCard.listId !== overId) {
            activeCard.listId = overId as Id;
            updateCard(activeId, activeCard.title, overId as Id);
            setCards((cards) => arrayMove(cards, activeIndex, activeIndex));
        }
    }
  }

  return (
    <div className="flex-1 p-4 md:p-6">
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragOver={onDragOver}
      >
        <ScrollArea className="w-full whitespace-nowrap rounded-lg">
          <div className="flex w-max gap-4 p-1">
            <SortableContext items={listsId}>
              {lists.map((list) => (
                <BoardColumn
                  key={list.id}
                  list={list}
                  deleteList={deleteList}
                  updateList={updateList}
                  createCard={createCard}
                  cards={cards.filter((card) => card.listId === list.id)}
                  deleteCard={deleteCard}
                  updateCard={(id, title) => updateCard(id, title)}
                />
              ))}
            </SortableContext>
            <Button
              onClick={createBoard}
              variant="outline"
              className="flex h-fit min-w-[270px] cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed bg-card p-4 transition-colors hover:bg-secondary"
            >
              <PlusCircle />
              Add New Board
            </Button>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {typeof document !== 'undefined' && createPortal(
          <DragOverlay>
            {activeList && (
              <BoardColumn
                list={activeList}
                deleteList={deleteList}
                updateList={updateList}
                createCard={createCard}
                cards={cards.filter((card) => card.listId === activeList.id)}
                deleteCard={deleteCard}
                updateCard={(id, title) => updateCard(id, title)}
              />
            )}
            {activeCard && (
              <CardItem card={activeCard} deleteCard={deleteCard} updateCard={(id, title) => updateCard(id, title)} />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </div>
  );
}
