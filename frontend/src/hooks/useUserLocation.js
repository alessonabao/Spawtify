import { useGeolocated } from 'react-geolocated';

//Retrieve the user location (coordinates) from the browser
export default function useUserLocation() {
  const { coords, isGeolocationAvailable, isGeolocationEnabled } = useGeolocated({
    positionOptions: {
      enableHighAccuracy: true
    }
  });  
  return ({coords, isGeolocationAvailable, isGeolocationEnabled});
}