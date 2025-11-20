export type SeatStatus = 'available' | 'reserved' | 'sold' | 'held';

export interface Seat {
  id: string;
  col: number;
  x: number;
  y: number;
  priceTier: number;
  status: SeatStatus;
}

export interface Row {
  index: number;
  seats: Seat[];
}

export interface Section {
  id: string;
  label: string;
  transform: {
    x: number;
    y: number;
    scale: number;
  };
  rows: Row[];
}

export interface VenueMap {
  width: number;
  height: number;
}

export interface VenueData {
  venueId: string;
  name: string;
  map: VenueMap;
  sections: Section[];
}

export interface SelectedSeat {
  seatId: string;
  sectionId: string;
  rowIndex: number;
  col: number;
  priceTier: number;
  status: SeatStatus;
}

export const PRICE_TIERS: Record<number, number> = {
  1: 50,   // Lower Bowl
  2: 30,   // Upper Bowl
  3: 100,  // VIP
};

