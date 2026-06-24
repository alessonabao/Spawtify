import { useMap } from "react-leaflet";
import { useEffect } from "react";

/**
 * utils/dragDropHandler.js - Drag-and-drop interaction handler for the Leaflet map.
 *
 * A React Leaflet component that listens for drag-and-drop events
 * directly on the map container. Allows users to drag a species card
 * from the UI and drop it onto a map location to initiate a new sighting.
 *
 * On drop:
 * - Reads the species from the drag event's dataTransfer data
 * - Converts the drop position to GPS coordinates using Leaflet's
 *   mouseEventToLatLng()
 * - Calls the onDrop callback with { latlng, specie } so the parent
 *   component can open a form or handle the new spot creation
 *
 * Renders nothing (returns null) — it only attaches and cleans up
 * event listeners on the map container.
 *
 * Connects to:
 * - Any parent map component that passes an onDrop handler
 * - useSpawtify.js → addSpot() is typically called after onDrop
 */

export default function DragDropHandler({ onDrop }) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();

    const handleDragOver = (e) => {
      e.preventDefault();
    };

    const handleDrop = (e) => {
      e.preventDefault();

      const specie = e.dataTransfer.getData("newSpot");
      if (!specie) return;

      const latlng = map.mouseEventToLatLng(e);
      const coords = [latlng.lat, latlng.lng];

      onDrop({ latlng: coords, specie });
    };

    container.addEventListener("dragover", handleDragOver);
    container.addEventListener("drop", handleDrop);

    return () => {
      container.removeEventListener("dragover", handleDragOver);
      container.removeEventListener("drop", handleDrop);
    };
  }, [map, onDrop]);

  return null;
}
