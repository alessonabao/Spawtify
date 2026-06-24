//Component to define the cards where the nearby animals are displayed

/**
 * components/NearbyAnimalCard.jsx - Card for a nearby animal sighting.
 *
 * What it does:
 * - Renders a horizontal card with the spot's photo, species, breed,
 *   and description
 *
 * Props:
 * - info → a spot object with species, breed, description, and pic
 *
 * No hooks, no API calls. Pure presentational component.
 *
 * Connects to:
 * - pages/HomePage.jsx → rendered in the "Animals Nearby" section;
 *                        data comes from getNearAnimals() in homePageFx.js
 */

export default function NearbyAnimalCard({ info }) {
  return (
    <>
      <div class="max-w-[400px]">
        <a class="flex flex-col items-center bg-[#ff9689] border-gray-200 rounded-lg shadow-sm md:flex-row md:w-[400px] h-[165px] dark:border-[#ff9689] dark:bg-[#ff9689] dark:hover:bg-[#ff8989]">
          <img
            class="object-cover ml-4 w-full max-h-[140px] rounded-t-lg md:h-auto md:w-48 md:rounded-none md:rounded-s-lg"
            src={info.pic ? info.pic : "dummy"}
            alt=""
          />
          <div class="flex flex-col justify-between p-4 leading-normal">
            <h5 class="mb-2 text-2xl font-bold tracking-tight text-white dark:text-white">
              {info.species}
            </h5>
            <h5 class="mb-2 text-l font-bold tracking-tight text-white dark:text-white">
              {info.breed}
            </h5>
            <p class="mb-3 font-normal text-white dark:text-white">{info.description}</p>
          </div>
        </a>
      </div>
    </>
  );
}
