/**
 * utils/homePageFx.js - Geographic distance utility functions for the map.
 *
 * Exports:
 * - getNearAnimals(userLocation, spots, animals)
 *     Takes the user's GPS coordinates and a list of spots, and returns
 *     only the spots within 1km of the user. Used to highlight nearby
 *     sightings on the map.
 *
 * - getNearPets(latlng, animals)
 *     Takes a dropped pin coordinate and a list of registered animals,
 *     and returns animals whose roaming area is within 1km of that pin.
 *     Used when a user drops a spot on the map to find nearby registered pets.
 *
 * Both functions use the Haversine formula internally to calculate real
 * geographic distance between two GPS coordinates on the Earth's surface.
 *
 * No backend calls. No React state. Pure calculation functions.
 */

//Return a list of spots that are within a particular distance
export function getNearAnimals(userLocation, spots, animals) {
  const NEARBY_DISTANCE = 1; //Fixed distance (km) in which we say an animal is nearby
  const nearby_spots = [];

  //Check for each spot if the distance between its location and the user location is within the nearby radius
  spots.forEach((spot) => {
    if (haversineDistance(userLocation, spot) <= NEARBY_DISTANCE) {
      nearby_spots.push(spot);
    }
  });

  return nearby_spots;
}

//Use Haversine formula to find the distance between 2 points based on coord
function haversineDistance(userLocation, spot) {
  const EARTH_RADIUS = 6371; //in km

  const phi_1 = toRadians(userLocation.latitude); //Latitude in radians
  const phi_2 = toRadians(spot.location.coordinates[0]); //Latitude in radians
  const deltaPhi = toRadians(spot.location.coordinates[0] - userLocation.latitude); //Difference of latitude in radians
  const deltaLambda = toRadians(spot.location.coordinates[1] - userLocation.longitude); //Difference of longitude in radians

  //First part of mathematical expression
  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi_1) * Math.cos(phi_2) * Math.sin(deltaLambda / 2) ** 2;

  //Second part of mathematical expression
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  //Distance between the two points
  const distance = EARTH_RADIUS * c;

  return distance;
}

//Return the distance between the user dropped spot and the animal roaming area
export function getNearPets(latlng, animals) {
  const NEARBY_DISTANCE = 1; //Fixed distance (km) in which we say an animal is nearby
  const nearby_spots = [];

  animals.forEach((animal) => {
    if (
      animal.roaming_area?.coordinates &&
      Array.isArray(animal.roaming_area.coordinates) &&
      animal.roaming_area.coordinates.length === 2
    ) {
      //Check for each animal if the distance between its roaming area and the user location is within the nearby radius
      if (petDistance(latlng, animal) <= NEARBY_DISTANCE) {
        nearby_spots.push(animal);
      }
    }
  });
  return nearby_spots;
}

function petDistance(latlng, animal) {
  const EARTH_RADIUS = 6371; //in km

  const phi_1 = toRadians(latlng?.[0]); //Latitude in radians
  const phi_2 = toRadians(animal.roaming_area?.coordinates?.[1]); //Latitude in radians
  const deltaPhi = toRadians(animal.roaming_area?.coordinates?.[1] - latlng?.[0]); //Difference of latitude in radians
  const deltaLambda = toRadians(animal.roaming_area?.coordinates?.[0] - latlng?.[1]); //Difference of longitude in radians

  //First part of mathematical expression
  const a =
    Math.sin(deltaPhi / 2) ** 2 +
    Math.cos(phi_1) * Math.cos(phi_2) * Math.sin(deltaLambda / 2) ** 2;

  //Second part of mathematical expression
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  //Distance between the two points
  const distance = EARTH_RADIUS * c;

  return distance;
}

//Transform degrees to radians
function toRadians(degree) {
  return degree * (Math.PI / 180);
}
