import { useMap } from 'react-leaflet';
import { useEffect } from 'react';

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