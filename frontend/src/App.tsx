import { useState, useEffect, useCallback } from 'react';
import { VenueData, SelectedSeat } from './types';
import { useSeatSelection } from './hooks/useSeatSelection';
import SeatingMap from './components/SeatingMap';
import SeatingMapLegend from './components/SeatingMapLegend';
import SelectionSummary from './components/SelectionSummary';
import SeatDetails from './components/SeatDetails';
import './App.css';

function App() {
  const [venue, setVenue] = useState<VenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [focusedSeat, setFocusedSeat] = useState<SelectedSeat | null>(null);

  const {
    selectedSeats,
    toggleSeat,
    clearSelection,
    isAtMaxCapacity,
    selectionCount,
  } = useSeatSelection();

  // Load venue data on mount
  useEffect(() => {
    const loadVenue = async () => {
      try {
        const response = await fetch('/venue.json');
        if (!response.ok) {
          throw new Error(`Failed to load venue data: ${response.statusText}`);
        }
        const data: VenueData = await response.json();
        setVenue(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    loadVenue();
  }, []);

  const handleSeatClick = useCallback((seat: SelectedSeat) => {
    toggleSeat(seat);
  }, [toggleSeat]);

  const handleSeatFocus = useCallback((seat: SelectedSeat | null) => {
    setFocusedSeat(seat);
  }, []);

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">Loading venue data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="error">
          <h2>Error Loading Venue</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!venue) {
    return (
      <div className="app-container">
        <div className="error">
          <h2>No Venue Data</h2>
          <p>Venue data could not be loaded.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>{venue.name}</h1>
        <p className="subtitle">Interactive Seating Map</p>
        {isAtMaxCapacity && (
          <div className="capacity-warning" role="alert" aria-live="polite">
            Maximum selection reached (8 seats). Remove a seat to select another.
          </div>
        )}
      </header>

      <main className="app-main">
        <div className="map-section">
          <SeatingMapLegend />
          <SeatingMap
            venue={venue}
            selectedSeats={selectedSeats}
            onSeatClick={handleSeatClick}
            onSeatFocus={handleSeatFocus}
            isAtMaxCapacity={isAtMaxCapacity}
          />
        </div>

        <aside className="sidebar">
          <SeatDetails seat={focusedSeat} venueName={venue.name} />
          <SelectionSummary selectedSeats={selectedSeats} onClear={clearSelection} />
        </aside>
      </main>

      <footer className="app-footer">
        <p>
          Selected: {selectionCount} of 8 seats | Use arrow keys to navigate, Enter/Space to
          select
        </p>
      </footer>
    </div>
  );
}

export default App;

