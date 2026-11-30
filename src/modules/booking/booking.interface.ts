export enum BookingStatus {
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
}

export type TBookingID = number | string;

export interface IBooking {
  id: TBookingID;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export type TCreateBookingPayload = Pick<
  IBooking,
  "event_id" | "tickets_booked"
>;
