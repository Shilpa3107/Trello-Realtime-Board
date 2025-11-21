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
import { io } from 'socket.io-client';

import type { Id, ListType, CardType } from '@/lib/types';
import { initialLists, initialCards } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { BoardColumn } from './board-column';
import { CardItem } from './card-item';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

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
    // This is where you'd connect to your actual WebSocket server.
    // The URL would be the address of your backend server.
    // e.g., const socket = io("https://your-backend-url.com");
    // For this demonstration, we are not connecting to a real server.

    // socket.on('connect', () => {
    //   console.log('Connected to WebSocket server');
    //   toast({ title: "Real-time sync enabled", description: "Connected to WebSocket server." });
    // });

    // socket.on('trello_event', (event) => {
    //   console.log('Received Trello event:', event);
    //   // Here you would handle events from your backend
    //   // e.g., createCard, updateCard, deleteCard
    //   // For example:
    //   // if (event.type === 'createCard') {
    //   //   setCards(c => [...c, event.payload]);
    //   //   toast({ title: "New Card Added Remotely" });
    //   // }
    // });

    // return () => {
    //   socket.disconnect();
    // };
  }, [toast]);


  function createList() {
    const newList: ListType = {
      id: generateId(),
      title: `New List`,
    };
    setLists([...lists, newList]);
    toast({ title: 'List Created', description: `New list "${newList.title}" has been added.` });
    // In a real app: POST /api/boards (or lists)
  }

  function deleteList(id: Id) {
    const filteredLists = lists.filter((list) => list.id !== id);
    setLists(filteredLists);
    setCards(cards.filter(c => c.listId !== id));
    toast({ title: 'List Deleted', variant: 'destructive' });
  }

  function updateList(id: Id, title: string) {
    const newLists = lists.map((list) => {
      if (list.id !== id) return list;
      return { ...list, title };
    });
    setLists(newLists);
    toast({ title: 'List Updated' });
  }

  function createCard(listId: Id) {
    const newCard: CardType = {
      id: generateId(),
      listId,
      title: `New Card`,
    };
    setCards([...cards, newCard]);
    toast({ title: 'Card Created', description: `New card added to list.` });
    // In a real app: POST /api/tasks
  }

  function deleteCard(id: Id) {
    setCards(cards.filter((card) => card.id !== id));
    toast({ title: 'Card Deleted', variant: 'destructive' });
    // In a real app: DELETE /api/tasks/:cardId
  }

  function updateCard(id: Id, title: string) {
    const newCards = cards.map((card) => {
      if (card.id !== id) return card;
      return { ...card, title };
    });
    setCards(newCards);
    toast({ title: 'Card Updated' });
    // In a real app: PUT /api/tasks/:cardId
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
      setCards((cards) => {
        const activeIndex = cards.findIndex((c) => c.id === activeId);
        const overIndex = cards.findIndex((c) => c.id === overId);
        
        if (cards[activeIndex].listId != cards[overIndex].listId) {
            cards[activeIndex].listId = cards[overIndex].listId;
            return arrayMove(cards, activeIndex, overIndex - 1);
        }
        return arrayMove(cards, activeIndex, overIndex);
      });
    }
    
    const isOverAList = over.data.current?.type === "List";
    if (isActiveACard && isOverAList) {
        setCards((cards) => {
            const activeIndex = cards.findIndex((c) => c.id === activeId);
            cards[activeIndex].listId = overId;
            return arrayMove(cards, activeIndex, activeIndex);
        });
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
                  updateCard={updateCard}
                />
              ))}
            </SortableContext>
            <Button
              onClick={createList}
              variant="outline"
              className="flex h-fit min-w-[270px] cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed bg-card p-4 transition-colors hover:bg-secondary"
            >
              <PlusCircle />
              Add Another List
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
                updateCard={updateCard}
              />
            )}
            {activeCard && (
              <CardItem card={activeCard} deleteCard={deleteCard} updateCard={updateCard} />
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
    </div>
  );
}
