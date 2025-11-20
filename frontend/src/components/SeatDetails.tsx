import React from 'react';
import { SelectedSeat, PRICE_TIERS } from '../types';
import './SeatDetails.css';

interface SeatDetailsProps {
  seat: SelectedSeat | null;
  venueName: string;
}

const SeatDetails: React.FC<SeatDetailsProps> = ({ seat, venueName }) => {
  if (!seat) {
    return (
      <div className="seat-details empty" aria-live="polite">
        <p>Click or navigate to a seat to see details</p>
      </div>
    );
  }

  const price = PRICE_TIERS[seat.priceTier] || 0;
  const tierName = seat.priceTier === 1 ? 'Lower Bowl' : seat.priceTier === 2 ? 'Upper Bowl' : 'VIP';

  return (
    <div className="seat-details" aria-live="polite" role="region" aria-label="Seat details">
      <h3>Seat Information</h3>
      <dl className="details-list">
        <div className="detail-item">
          <dt>Seat ID:</dt>
          <dd>{seat.seatId}</dd>
        </div>
        <div className="detail-item">
          <dt>Section:</dt>
          <dd>{seat.sectionId}</dd>
        </div>
        <div className="detail-item">
          <dt>Row:</dt>
          <dd>{seat.rowIndex}</dd>
        </div>
        <div className="detail-item">
          <dt>Column:</dt>
          <dd>{seat.col}</dd>
        </div>
        <div className="detail-item">
          <dt>Price Tier:</dt>
          <dd>{tierName} (Tier {seat.priceTier})</dd>
        </div>
        <div className="detail-item">
          <dt>Price:</dt>
          <dd className="price">${price.toFixed(2)}</dd>
        </div>
        <div className="detail-item">
          <dt>Status:</dt>
          <dd>{seat.status.charAt(0).toUpperCase() + seat.status.slice(1)}</dd>
        </div>
        <div className="detail-item">
          <dt>Venue:</dt>
          <dd>{venueName}</dd>
        </div>
      </dl>
    </div>
  );
};

export default SeatDetails;

