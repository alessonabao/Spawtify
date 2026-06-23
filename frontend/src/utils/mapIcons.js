// Defining the icons for the leaflet map
import L from 'leaflet';

const icons = {
  cat: L.divIcon({
    html: '<div class="text-2xl">🐱</div>',
    iconSize: [30, 30],
    className: ''
  }),
  dog: L.divIcon({
    html: '<div class="text-2xl">🐶</div>',
    iconSize: [30, 30],
    className: ''
  }),
  bird: L.divIcon({
    html: '<div class="text-2xl">🐦</div>',
    iconSize: [30, 30],
    className: ''
  }),
  fish: L.divIcon({
    html: '<div class="text-2xl">🐠</div>',
    iconSize: [30, 30],
    className: ''
  }),
  paw: L.divIcon({
    html: '<div class="text-2xl">🐾</div>',
    iconSize: [30, 30],
    className: ''
  }),
  user: L.divIcon({
    html: `<div style="width: 40px; height: 40px;">
           <img src="../../spawtifyIcon.png" style="width: 100%; height: 100%;" />
         </div>`,
    iconSize: [30, 30],
    className: ''
  }),
  house: L.divIcon({
    html: '<div class="text-2xl">🏠</div>',
    iconSize: [30,30],
    className: ''
  })
};

export default icons;
