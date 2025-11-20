import React from 'react';
import { Seat as SeatType, SeatStatus, PRICE_TIERS } from '../types';

interface SeatProps {
  seat: SeatType;
  sectionId: string;
  rowIndex: number;
  isSelected: boolean;
  isFocused: boolean;
  isSelectable: boolean;
  onClick: () => void;
  onFocus: () => void;
  onBlur: () => void;
}

const Seat: React.FC<SeatProps> = ({
  seat,
  sectionId,
  rowIndex,
  isSelected,
  isFocused,
  isSelectable,
  onClick,
  onFocus,
  onBlur,
}) => {
  const getStatusColor = (status: SeatStatus): string => {
    switch (status) {
      case 'available':
        return isSelected ? '#4CAF50' : '#2196F3';
      case 'reserved':
        return '#FF9800';
      case 'sold':
        return '#757575';
      case 'held':
        return '#9C27B0';
      default:
        return '#CCCCCC';
    }
  };

  const getStatusLabel = (status: SeatStatus): string => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'reserved':
        return 'Reserved';
      case 'sold':
        return 'Sold';
      case 'held':
        return 'Held';
      default:
        return 'Unknown';
    }
  };

  const isClickable = seat.status === 'available' && isSelectable;
  const price = PRICE_TIERS[seat.priceTier] || 0;
  const ariaLabel = `Seat ${seat.id}, Section ${sectionId}, Row ${rowIndex}, Column ${seat.col}, ${getStatusLabel(seat.status)}, Price $${price}`;
  const seatNumber = seat.id.split('-').pop() || seat.col.toString();

  const getStrokeColor = () => {
    if (isSelected) return '#FFFFFF';
    if (isFocused) return '#FFD700';
    return '#000000';
  };

  const getStrokeWidth = () => {
    if (isSelected) return 3;
    if (isFocused) return 3;
    return 2;
  };

  const getRadius = () => {
    if (isSelected || isFocused) return 10;
    return 8;
  };

  return (
    <g className="seat-group">
      {isFocused && !isSelected && (
        <circle
          cx={seat.x}
          cy={seat.y}
          r={12}
          fill="none"
          stroke="#FFD700"
          strokeWidth={3}
          strokeDasharray="4 4"
          opacity={0.8}
          className="seat-focus-ring"
          pointerEvents="none"
        />
      )}
      <circle
        cx={seat.x}
        cy={seat.y}
        r={getRadius()}
        fill={getStatusColor(seat.status)}
        stroke={getStrokeColor()}
        strokeWidth={getStrokeWidth()}
        opacity={isClickable ? 1 : 0.6}
        className={isClickable ? 'seat-clickable' : 'seat-disabled'}
        style={{
          cursor: isClickable ? 'pointer' : 'not-allowed',
          transition: 'filter 0.2s ease, stroke-width 0.2s ease, opacity 0.2s ease',
        }}
        onClick={isClickable ? onClick : undefined}
        onFocus={isClickable ? onFocus : undefined}
        onBlur={onBlur}
        tabIndex={isClickable ? 0 : -1}
        role="button"
        aria-label={ariaLabel}
        aria-pressed={isSelected}
        aria-disabled={!isClickable}
      />
      <text
        x={seat.x}
        y={seat.y + 4}
        textAnchor="middle"
        fontSize="8"
        fill={isSelected ? '#FFFFFF' : isFocused ? '#FFD700' : '#000000'}
        fontWeight="bold"
        pointerEvents="none"
        style={{ userSelect: 'none' }}
      >
        {seatNumber}
      </text>
      {seat.status === 'available' && (
        <circle
          cx={seat.x + 6}
          cy={seat.y - 6}
          r={4}
          fill={seat.priceTier === 1 ? '#1976D2' : seat.priceTier === 2 ? '#F57C00' : '#7B1FA2'}
          stroke="#FFFFFF"
          strokeWidth="1"
          opacity={0.9}
          pointerEvents="none"
        />
      )}
      <title>{`${getStatusLabel(seat.status)} - Section ${sectionId}, Row ${rowIndex}, Seat ${seatNumber} - $${price}`}</title>
    </g>
  );
};

export default React.memo(Seat);

