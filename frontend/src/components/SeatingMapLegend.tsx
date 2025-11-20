import React from 'react';
import { PRICE_TIERS } from '../types';
import './SeatingMapLegend.css';

const SeatingMapLegend: React.FC = () => {
  return (
    <div className="seating-map-legend" role="region" aria-label="Seating map legend">
      <h3 className="legend-title">Legend</h3>
      
      <div className="legend-section">
        <h4 className="legend-section-title">Seat Status</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color available" aria-label="Available seat color"></div>
            <span>Available</span>
          </div>
          <div className="legend-item">
            <div className="legend-color selected" aria-label="Selected seat color"></div>
            <span>Selected</span>
          </div>
          <div className="legend-item">
            <div className="legend-color reserved" aria-label="Reserved seat color"></div>
            <span>Reserved</span>
          </div>
          <div className="legend-item">
            <div className="legend-color sold" aria-label="Sold seat color"></div>
            <span>Sold</span>
          </div>
          <div className="legend-item">
            <div className="legend-color held" aria-label="Held seat color"></div>
            <span>Held</span>
          </div>
        </div>
      </div>

      <div className="legend-section">
        <h4 className="legend-section-title">Price Tiers</h4>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-tier-badge tier-1">Tier 1</span>
            <span>${PRICE_TIERS[1]}</span>
          </div>
          <div className="legend-item">
            <span className="legend-tier-badge tier-2">Tier 2</span>
            <span>${PRICE_TIERS[2]}</span>
          </div>
          <div className="legend-item">
            <span className="legend-tier-badge tier-3">Tier 3</span>
            <span>${PRICE_TIERS[3]}</span>
          </div>
        </div>
      </div>

      <div className="legend-instructions">
        <p className="legend-instruction-text">
          <strong>Tip:</strong> Click on available seats to select them. Use arrow keys to navigate.
        </p>
      </div>
    </div>
  );
};

export default SeatingMapLegend;

