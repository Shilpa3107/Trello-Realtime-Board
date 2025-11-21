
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
import { initialLists, initialCards } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { BoardColumn } from './board-column';
import { CardItem } from './card-item';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const API_URL = 'http://localhost:3001';

export function BoardView() {
  const [lists, setLists] = useState<ListType[]>(initialLists);
  const listsId = useMemo(() => lists.map((list) => list.id), [lists]);
  const [cards, setCards] = useState<CardType[]>(initialCards);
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
    const socket: Socket = io(API_URL);

    socket.on('connect', () => {
      console.log('Connected to WebSocket server');
      toast({ title: "Real-time sync enabled", description: "Connected to WebSocket server." });
    });

    socket.on('trello_event', (event) => {
      console.log('Received Trello event:', event);
      const { action } = event;
      
      // A simple example of handling a card creation event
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
        const updatedCard: CardType = {
            id: action.data.card.id,
            listId: action.data.list.id,
            title: action.data.card.name,
        };
        setCards(cards => cards.map(c => c.id === updatedCard.id ? updatedCard : c));

        if (action.data.old?.idList) {
           toast({ title: `Card moved to "${action.data.list.name}"` });
        } else {
           toast({ title: "Card Updated Remotely" });
        }
      }

      if (action.type === 'deleteCard' || (action.type === 'updateCard' && action.data.card.closed)) {
        const cardId = action.data.card.id;
        setCards(cards => cards.filter(c => c.id !== cardId));
        toast({ title: "Card Deleted Remotely", variant: 'destructive' });
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [toast]);


  async function createList() {
    try {
      // This is a simplified example. A real app would get the board ID.
      const boardName = "My Trello Board"; 
      const response = await axios.post(`${API_URL}/api/boards`, { name: boardName });
      const newBoard = response.data;
      
      // Trello creates default lists. We would fetch them here.
      // For now, we'll just add a placeholder.
      const newList: ListType = {
        id: newBoard.id, // Using board ID as a placeholder for list
        title: `New List from ${boardName}`,
      };
      setLists([...lists, newList]);
      toast({ title: 'Board Created', description: `Board "${boardName}" created in Trello.` });

    } catch (error) {
      console.error(error);
      toast({ title: 'Error creating board', variant: 'destructive' });
    }
  }

  function deleteList(id: Id) {
    const filteredLists = lists.filter((list) => list.id !== id);
    setLists(filteredLists);
    setCards(cards.filter(c => c.listId !== id));
    toast({ title: 'List Deleted', variant: 'destructive' });
    // In a real Trello app, you'd call an API to delete the list.
  }

  function updateList(id: Id, title: string) {
    const newLists = lists.map((list) => {
      if (list.id !== id) return list;
      return { ...list, title };
    });
    setLists(newLists);
    toast({ title: 'List Updated' });
     // In a real Trello app, you'd call an API to update the list title.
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
        toast({ title: "List Moved" });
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
        
        if (cards[activeIndex].listId != cards[overIndex].listId) {
            // Update card's listId in backend and locally
            updateCard(activeId, cards[activeIndex].title, cards[overIndex].listId);
            setCards((cards) => {
                let newCards = [...cards];
                newCards[activeIndex].listId = cards[overIndex].listId;
                newCards = arrayMove(newCards, activeIndex, overIndex - 1);
                return newCards;
            });
        } else {
             setCards(cards => arrayMove(cards, activeIndex, overIndex));
        }
    }
    
    const isOverAList = over.data.current?.type === "List";
    if (isActiveACard && isOverAList) {
        const activeIndex = cards.findIndex((c) => c.id === activeId);
        // Ensure card is not already in the list
        if(cards[activeIndex].listId !== overId) {
            updateCard(activeId, cards[activeIndex].title, overId as Id);
            setCards((cards) => {
                const newCards = [...cards];
                newCards[activeIndex].listId = overId;
                return arrayMove(newCards, activeIndex, activeIndex);
            });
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
              onClick={createList}
              variant="outline"
              className="flex h-fit min-w-[270px] cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed bg-card p-4 transition-colors hover:bg-secondary"
            >
              <PlusCircle />
              Add Another Board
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
