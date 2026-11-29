export interface IEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: string;
  created_at: string;
  updated_at: string;
}

export type TCreateEventPayload = Pick<
  IEvent,
  | "title"
  | "description"
  | "category"
  | "date"
  | "location"
  | "total_seats"
  | "price"
>;
