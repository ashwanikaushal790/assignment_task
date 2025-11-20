import { useState, useEffect, useCallback } from 'react';
import { SelectedSeat } from '../types';

const STORAGE_KEY = 'seating-map-selection';
const MAX_SELECTION = 8;

export function useSeatSelection() {
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as SelectedSeat[];
      }
    } catch (error) {
      console.error('Failed to load selection from localStorage:', error);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedSeats));
    } catch (error) {
      console.error('Failed to save selection to localStorage:', error);
    }
  }, [selectedSeats]);

  const addSeat = useCallback((seat: SelectedSeat) => {
    setSelectedSeats((prev) => {
      if (prev.some((s) => s.seatId === seat.seatId)) {
        return prev;
      }
      if (prev.length >= MAX_SELECTION) {
        return prev;
      }
      return [...prev, seat];
    });
  }, []);

  const removeSeat = useCallback((seatId: string) => {
    setSelectedSeats((prev) => prev.filter((s) => s.seatId !== seatId));
  }, []);

  const toggleSeat = useCallback(
    (seat: SelectedSeat) => {
      const isSelected = selectedSeats.some((s) => s.seatId === seat.seatId);
      if (isSelected) {
        removeSeat(seat.seatId);
      } else {
        addSeat(seat);
      }
    },
    [selectedSeats, addSeat, removeSeat]
  );

  const clearSelection = useCallback(() => {
    setSelectedSeats([]);
  }, []);

  const isSeatSelected = useCallback(
    (seatId: string) => {
      return selectedSeats.some((s) => s.seatId === seatId);
    },
    [selectedSeats]
  );

  const isAtMaxCapacity = selectedSeats.length >= MAX_SELECTION;

  return {
    selectedSeats,
    addSeat,
    removeSeat,
    toggleSeat,
    clearSelection,
    isSeatSelected,
    isAtMaxCapacity,
    selectionCount: selectedSeats.length,
    maxSelection: MAX_SELECTION,
  };
}

