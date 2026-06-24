// Defining the icons for the leaflet map
import L from "leaflet";

/**
 * utils/mapIcons.js - Custom Leaflet map marker icon definitions.
 *
 * Defines and exports a set of emoji-based div icons for use as
 * markers on the React Leaflet map. Each icon corresponds to an
 * animal type or map role:
 * - cat, dog, bird, fish  → animal sighting markers
 * - paw                   → generic/unknown animal marker
 * - user                  → the user's current location (uses Spawtify logo)
 * - house                 → registered animal roaming area marker
 *
 * Icons are created using Leaflet's L.divIcon with emoji rendered
 * inside a styled div, sized at 30x30px.
 *
 * No backend calls. No React state. Import and use directly in map components.
 */

const icons = {
  cat: L.divIcon({
    html: '<div class="text-2xl">🐱</div>',
    iconSize: [30, 30],
    className: ""
  }),
  dog: L.divIcon({
    html: '<div class="text-2xl">🐶</div>',
    iconSize: [30, 30],
    className: ""
  }),
  bird: L.divIcon({
    html: '<div class="text-2xl">🐦</div>',
    iconSize: [30, 30],
    className: ""
  }),
  fish: L.divIcon({
    html: '<div class="text-2xl">🐠</div>',
    iconSize: [30, 30],
    className: ""
  }),
  paw: L.divIcon({
    html: '<div class="text-2xl">🐾</div>',
    iconSize: [30, 30],
    className: ""
  }),
  user: L.divIcon({
    html: `<div style="width: 40px; height: 40px;">
           <img src="../../spawtifyIcon.png" style="width: 100%; height: 100%;" />
         </div>`,
    iconSize: [30, 30],
    className: ""
  }),
  house: L.divIcon({
    html: '<div class="text-2xl">🏠</div>',
    iconSize: [30, 30],
    className: ""
  })
};

export default icons;
