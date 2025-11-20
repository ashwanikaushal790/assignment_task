import React from 'react';
import { SelectedSeat, PRICE_TIERS } from '../types';
import './SelectionSummary.css';

interface SelectionSummaryProps {
  selectedSeats: SelectedSeat[];
  onClear: () => void;
}

const SelectionSummary: React.FC<SelectionSummaryProps> = ({
  selectedSeats,
  onClear,
}) => {
  const calculateSubtotal = () => {
    return selectedSeats.reduce((total, seat) => {
      const price = PRICE_TIERS[seat.priceTier] || 0;
      return total + price;
    }, 0);
  };

  const subtotal = calculateSubtotal();

  if (selectedSeats.length === 0) {
    return (
      <div className="selection-summary empty">
        <p>No seats selected. Click on available seats to add them to your selection.</p>
      </div>
    );
  }

  return (
    <div className="selection-summary">
      <div className="summary-header">
        <h2>Your Selection ({selectedSeats.length} of 8)</h2>
        <button
          onClick={onClear}
          className="clear-button"
          aria-label="Clear all selected seats"
        >
          Clear All
        </button>
      </div>

      <div className="selected-seats-list">
        {selectedSeats.map((seat) => {
          const price = PRICE_TIERS[seat.priceTier] || 0;
          return (
            <div key={seat.seatId} className="selected-seat-item">
              <span className="seat-id">{seat.seatId}</span>
              <span className="seat-details">
                Section {seat.sectionId}, Row {seat.rowIndex}, Col {seat.col}
              </span>
              <span className="seat-price">${price}</span>
            </div>
          );
        })}
      </div>

      <div className="summary-footer">
        <div className="subtotal">
          <span className="subtotal-label">Subtotal:</span>
          <span className="subtotal-amount">${subtotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default SelectionSummary;

