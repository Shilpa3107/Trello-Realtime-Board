"use client";

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2 } from 'lucide-react';

import type { CardType, Id } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface CardItemProps {
  card: CardType;
  deleteCard: (id: Id) => void;
  updateCard: (id: Id, title: string) => void;
}

export function CardItem({ card, deleteCard, updateCard }: CardItemProps) {
  const [mouseIsOver, setMouseIsOver] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'Card',
      card,
    },
    disabled: editMode,
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const toggleEditMode = () => {
    setEditMode((prev) => !prev);
    setMouseIsOver(false);
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[100px] min-h-[100px] cursor-grab rounded-lg bg-primary/10 border-2 border-accent"
      />
    );
  }

  if (editMode) {
    return (
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <Textarea
          className="h-[100px] min-h-[100px] w-full resize-none rounded-lg border-2 border-accent p-2.5 text-sm"
          value={card.title}
          autoFocus
          placeholder="Enter card title"
          onBlur={toggleEditMode}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) toggleEditMode();
          }}
          onChange={(e) => updateCard(card.id, e.target.value)}
        />
      </div>
    );
  }

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setMouseIsOver(true)}
      onMouseLeave={() => setMouseIsOver(false)}
      onClick={toggleEditMode}
      className="group/card min-h-[100px] cursor-grab items-center rounded-lg p-2.5 text-sm shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex h-full w-full items-center whitespace-pre-wrap rounded-lg">
        {card.title}
      </div>

      {mouseIsOver && (
        <Button
          onClick={(e) => {
            e.stopPropagation();
            deleteCard(card.id);
          }}
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 stroke-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </Card>
  );
}
