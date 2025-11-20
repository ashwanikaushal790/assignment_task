import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { VenueData, Section, Seat as SeatType, SelectedSeat } from '../types';
import Seat from './Seat';
import './SeatingMap.css';

interface SeatingMapProps {
  venue: VenueData;
  selectedSeats: SelectedSeat[];
  onSeatClick: (seat: SelectedSeat) => void;
  onSeatFocus: (seat: SelectedSeat | null) => void;
  isAtMaxCapacity: boolean;
}

const SeatingMap: React.FC<SeatingMapProps> = ({
  venue,
  selectedSeats,
  onSeatClick,
  onSeatFocus,
  isAtMaxCapacity,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [focusedSeat, setFocusedSeat] = useState<SelectedSeat | null>(null);
  const [viewportBounds, setViewportBounds] = useState({ minX: 0, minY: 0, maxX: venue.map.width, maxY: venue.map.height });

  const allSeatsFlat = useMemo(() => {
    const seats: Array<{ seat: SeatType; section: Section; rowIndex: number }> = [];
    for (const section of venue.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          seats.push({ seat, section, rowIndex: row.index });
        }
      }
    }
    return seats;
  }, [venue]);

  useEffect(() => {
    const updateViewport = () => {
      if (svgRef.current) {
        const svg = svgRef.current;
        const viewBox = svg.viewBox.baseVal;
        const padding = 200;
        setViewportBounds({
          minX: viewBox.x - padding,
          minY: viewBox.y - padding,
          maxX: viewBox.x + viewBox.width + padding,
          maxY: viewBox.y + viewBox.height + padding,
        });
      }
    };
    
    updateViewport();
    const container = svgRef.current?.parentElement;
    if (container) {
      container.addEventListener('scroll', updateViewport);
    }
    window.addEventListener('resize', updateViewport);
    return () => {
      if (container) {
        container.removeEventListener('scroll', updateViewport);
      }
      window.removeEventListener('resize', updateViewport);
    };
  }, [venue]);

  useEffect(() => {
    if (!focusedSeat && venue && allSeatsFlat.length > 0) {
      const firstAvailable = allSeatsFlat.find(({ seat }) => seat.status === 'available');
      if (firstAvailable) {
        const initialSeat: SelectedSeat = {
          seatId: firstAvailable.seat.id,
          sectionId: firstAvailable.section.id,
          rowIndex: firstAvailable.rowIndex,
          col: firstAvailable.seat.col,
          priceTier: firstAvailable.seat.priceTier,
          status: firstAvailable.seat.status,
        };
        setFocusedSeat(initialSeat);
        onSeatFocus(initialSeat);
        setTimeout(() => {
          const seatElement = document.querySelector(`[data-seat-id="${firstAvailable.seat.id}"]`);
          if (seatElement instanceof HTMLElement) {
            seatElement.focus();
          }
        }, 100);
      }
    }
  }, [venue, focusedSeat, allSeatsFlat, onSeatFocus]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!focusedSeat) return;

      const { key } = e;
      let newFocus: SelectedSeat | null = null;

      const currentIndex = allSeatsFlat.findIndex(({ seat }) => seat.id === focusedSeat.seatId);
      if (currentIndex === -1) return;

      const current = allSeatsFlat[currentIndex];
      const { seat, section, rowIndex } = current;

      if (key === 'ArrowRight') {
        const nextSeatInRow = current.section.rows
          .find((r) => r.index === rowIndex)
          ?.seats.find((s) => s.col === seat.col + 1);
        
        if (nextSeatInRow) {
          newFocus = {
            seatId: nextSeatInRow.id,
            sectionId: section.id,
            rowIndex,
            col: nextSeatInRow.col,
            priceTier: nextSeatInRow.priceTier,
            status: nextSeatInRow.status,
          };
        } else {
          const nextRow = section.rows.find((r) => r.index === rowIndex + 1);
          if (nextRow && nextRow.seats.length > 0) {
            const firstSeat = nextRow.seats[0];
            newFocus = {
              seatId: firstSeat.id,
              sectionId: section.id,
              rowIndex: nextRow.index,
              col: firstSeat.col,
              priceTier: firstSeat.priceTier,
              status: firstSeat.status,
            };
          } else {
            const nextSectionIndex = venue.sections.findIndex((s) => s.id === section.id) + 1;
            if (nextSectionIndex < venue.sections.length) {
              const nextSection = venue.sections[nextSectionIndex];
              const firstRow = nextSection.rows[0];
              if (firstRow && firstRow.seats.length > 0) {
                const firstSeat = firstRow.seats[0];
                newFocus = {
                  seatId: firstSeat.id,
                  sectionId: nextSection.id,
                  rowIndex: firstRow.index,
                  col: firstSeat.col,
                  priceTier: firstSeat.priceTier,
                  status: firstSeat.status,
                };
              }
            }
          }
        }
      } else if (key === 'ArrowLeft') {
        const prevSeatInRow = section.rows
          .find((r) => r.index === rowIndex)
          ?.seats.find((s) => s.col === seat.col - 1);
        
        if (prevSeatInRow) {
          newFocus = {
            seatId: prevSeatInRow.id,
            sectionId: section.id,
            rowIndex,
            col: prevSeatInRow.col,
            priceTier: prevSeatInRow.priceTier,
            status: prevSeatInRow.status,
          };
        } else {
          const prevRow = section.rows.find((r) => r.index === rowIndex - 1);
          if (prevRow && prevRow.seats.length > 0) {
            const lastSeat = prevRow.seats[prevRow.seats.length - 1];
            newFocus = {
              seatId: lastSeat.id,
              sectionId: section.id,
              rowIndex: prevRow.index,
              col: lastSeat.col,
              priceTier: lastSeat.priceTier,
              status: lastSeat.status,
            };
          } else {
            const prevSectionIndex = venue.sections.findIndex((s) => s.id === section.id) - 1;
            if (prevSectionIndex >= 0) {
              const prevSection = venue.sections[prevSectionIndex];
              const lastRow = prevSection.rows[prevSection.rows.length - 1];
              if (lastRow && lastRow.seats.length > 0) {
                const lastSeat = lastRow.seats[lastRow.seats.length - 1];
                newFocus = {
                  seatId: lastSeat.id,
                  sectionId: prevSection.id,
                  rowIndex: lastRow.index,
                  col: lastSeat.col,
                  priceTier: lastSeat.priceTier,
                  status: lastSeat.status,
                };
              }
            }
          }
        }
      } else if (key === 'ArrowDown') {
        const nextRow = section.rows.find((r) => r.index === rowIndex + 1);
        if (nextRow) {
          const seatInNextRow = nextRow.seats.find((s) => s.col === seat.col);
          if (seatInNextRow) {
            newFocus = {
              seatId: seatInNextRow.id,
              sectionId: section.id,
              rowIndex: nextRow.index,
              col: seatInNextRow.col,
              priceTier: seatInNextRow.priceTier,
              status: seatInNextRow.status,
            };
          }
        } else {
          const nextSectionIndex = venue.sections.findIndex((s) => s.id === section.id) + 1;
          if (nextSectionIndex < venue.sections.length) {
            const nextSection = venue.sections[nextSectionIndex];
            const firstRow = nextSection.rows[0];
            if (firstRow) {
              const seatInNextSection = firstRow.seats.find((s) => s.col === seat.col);
              if (seatInNextSection) {
                newFocus = {
                  seatId: seatInNextSection.id,
                  sectionId: nextSection.id,
                  rowIndex: firstRow.index,
                  col: seatInNextSection.col,
                  priceTier: seatInNextSection.priceTier,
                  status: seatInNextSection.status,
                };
              }
            }
          }
        }
      } else if (key === 'ArrowUp') {
        const prevRow = section.rows.find((r) => r.index === rowIndex - 1);
        if (prevRow) {
          const seatInPrevRow = prevRow.seats.find((s) => s.col === seat.col);
          if (seatInPrevRow) {
            newFocus = {
              seatId: seatInPrevRow.id,
              sectionId: section.id,
              rowIndex: prevRow.index,
              col: seatInPrevRow.col,
              priceTier: seatInPrevRow.priceTier,
              status: seatInPrevRow.status,
            };
          }
        } else {
          const prevSectionIndex = venue.sections.findIndex((s) => s.id === section.id) - 1;
          if (prevSectionIndex >= 0) {
            const prevSection = venue.sections[prevSectionIndex];
            const lastRow = prevSection.rows[prevSection.rows.length - 1];
            if (lastRow) {
              const seatInPrevSection = lastRow.seats.find((s) => s.col === seat.col);
              if (seatInPrevSection) {
                newFocus = {
                  seatId: seatInPrevSection.id,
                  sectionId: prevSection.id,
                  rowIndex: lastRow.index,
                  col: seatInPrevSection.col,
                  priceTier: seatInPrevSection.priceTier,
                  status: seatInPrevSection.status,
                };
              }
            }
          }
        }
      } else if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        onSeatClick(focusedSeat);
        return;
      }

      if (newFocus) {
        e.preventDefault();
        setFocusedSeat(newFocus);
        onSeatFocus(newFocus);
        setTimeout(() => {
          const seatElement = document.querySelector(`[data-seat-id="${newFocus.seatId}"]`);
          if (seatElement instanceof HTMLElement) {
            seatElement.focus();
          }
        }, 0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusedSeat, venue, allSeatsFlat, onSeatClick, onSeatFocus]);

  const handleSeatClick = useCallback((seat: SeatType, section: Section, rowIndex: number) => {
    if (seat.status !== 'available') return;
    if (isAtMaxCapacity && !selectedSeats.some((s) => s.seatId === seat.id)) return;

    const selectedSeat: SelectedSeat = {
      seatId: seat.id,
      sectionId: section.id,
      rowIndex,
      col: seat.col,
      priceTier: seat.priceTier,
      status: seat.status,
    };
    onSeatClick(selectedSeat);
  }, [isAtMaxCapacity, selectedSeats, onSeatClick]);

  const handleSeatFocus = useCallback((seat: SeatType, section: Section, rowIndex: number) => {
    const selectedSeat: SelectedSeat = {
      seatId: seat.id,
      sectionId: section.id,
      rowIndex,
      col: seat.col,
      priceTier: seat.priceTier,
      status: seat.status,
    };
    setFocusedSeat(selectedSeat);
    onSeatFocus(selectedSeat);
  }, [onSeatFocus]);

  const handleSeatBlur = useCallback(() => {
    setFocusedSeat(null);
    onSeatFocus(null);
  }, [onSeatFocus]);

  return (
    <div className="seating-map-container">
      <svg
        ref={svgRef}
        width={venue.map.width}
        height={venue.map.height}
        viewBox={`0 0 ${venue.map.width} ${venue.map.height}`}
        className="seating-map-svg"
        aria-label={`Seating map for ${venue.name}`}
        role="img"
      >
        {venue.sections.map((section) => (
          <g
            key={section.id}
            transform={`translate(${section.transform.x}, ${section.transform.y}) scale(${section.transform.scale})`}
          >
            <g className="section-label-group">
              <rect
                x={-5}
                y={-25}
                width={section.label.length * 8 + 10}
                height={20}
                fill="#333"
                rx="4"
                opacity="0.8"
              />
              <text
                x={0}
                y={-10}
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="bold"
                aria-label={`Section ${section.label}`}
              >
                {section.label}
              </text>
            </g>

            {section.rows.map((row) => {
              const leftmostSeat = row.seats[0];
              const rowLabelX = leftmostSeat ? leftmostSeat.x - 25 : 0;
              const rowLabelY = leftmostSeat ? leftmostSeat.y : 0;

              return (
                <g key={`row-${row.index}`}>
                  <text
                    x={rowLabelX}
                    y={rowLabelY + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#666"
                    fontWeight="600"
                    aria-label={`Row ${row.index}`}
                  >
                    R{row.index}
                  </text>

                  {row.seats
                    .filter((seat) => {
                      const absX = section.transform.x + seat.x * section.transform.scale;
                      const absY = section.transform.y + seat.y * section.transform.scale;
                      return (
                        absX >= viewportBounds.minX &&
                        absX <= viewportBounds.maxX &&
                        absY >= viewportBounds.minY &&
                        absY <= viewportBounds.maxY
                      );
                    })
                    .map((seat) => {
                      const isSelected = selectedSeats.some((s) => s.seatId === seat.id);
                      const isFocused = focusedSeat?.seatId === seat.id;
                      const isSelectable = seat.status === 'available' && !isAtMaxCapacity;

                      return (
                        <g key={seat.id} data-seat-id={seat.id}>
                          <Seat
                            seat={seat}
                            sectionId={section.id}
                            rowIndex={row.index}
                            isSelected={isSelected}
                            isFocused={isFocused}
                            isSelectable={isSelectable}
                            onClick={() => handleSeatClick(seat, section, row.index)}
                            onFocus={() => handleSeatFocus(seat, section, row.index)}
                            onBlur={handleSeatBlur}
                          />
                        </g>
                      );
                    })}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
};

export default React.memo(SeatingMap);

