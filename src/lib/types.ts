export type Id = string;

export type CardType = {
  id: Id;
  listId: Id;
  title: string;
  description?: string;
};

export type ListType = {
  id: Id;
  title: string;
};
