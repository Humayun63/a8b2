import type { TUserID } from "../auth/auth.interface";

export type TEventID = number | string;

export interface IEvent {
  id: TEventID;
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: TUserID;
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

export type TUpdateEventPayload = Partial<IEvent>;
