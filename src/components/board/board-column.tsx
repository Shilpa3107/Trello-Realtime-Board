"use client";

import React, { useState, useMemo } from 'react';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { PlusCircle, Trash2, GripVertical } from 'lucide-react';
import type { CardType, Id, ListType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CardItem } from './card-item';

interface BoardColumnProps {
  list: ListType;
  deleteList: (id: Id) => void;
  updateList: (id: Id, title: string) => void;
  createCard: (listId: Id) => void;
  deleteCard: (id: Id) => void;
  updateCard: (id: Id, title: string) => void;
  cards: CardType[];
}

export function BoardColumn({
  list,
  deleteList,
  updateList,
  createCard,
  cards,
  deleteCard,
  updateCard,
}: BoardColumnProps) {
  const [editMode, setEditMode] = useState(false);
  const cardsIds = useMemo(() => cards.map((card) => card.id), [cards]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: {
      type: 'List',
      list,
    },
    disabled: editMode,
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="w-[270px] shrink-0 rounded-lg bg-primary/10 border-2 border-primary"
      />
    );
  }

  return (
    <Card ref={setNodeRef} style={style} className="w-[270px] shrink-0">
      <CardHeader
        {...attributes}
        {...listeners}
        className="flex cursor-grab flex-row items-center justify-between space-y-0 rounded-lg rounded-b-none border-b bg-card p-3 font-semibold"
      >
        <div className="flex items-center gap-2">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            {!editMode && <span onClick={() => setEditMode(true)} className="flex-grow">{list.title}</span>}
            {editMode && (
            <Input
                value={list.title}
                onChange={(e) => updateList(list.id, e.target.value)}
                autoFocus
                onBlur={() => setEditMode(false)}
                onKeyDown={(e) => {
                if (e.key === 'Enter') setEditMode(false);
                }}
                className="h-8 border-accent"
            />
            )}
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => deleteList(list.id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="flex flex-grow flex-col gap-2 p-2">
        <div className="flex flex-grow flex-col gap-2">
          <SortableContext items={cardsIds}>
            {cards.map((card) => (
              <CardItem
                key={card.id}
                card={card}
                deleteCard={deleteCard}
                updateCard={updateCard}
              />
            ))}
          </SortableContext>
        </div>
        <Button onClick={() => createCard(list.id)} variant="ghost" className="flex items-center gap-2 text-muted-foreground">
          <PlusCircle className="h-4 w-4" />
          Add a card
        </Button>
      </CardContent>
    </Card>
  );
}
