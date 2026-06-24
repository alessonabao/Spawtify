// Import the creators data
import { creators } from "../utils/creators.js";

/**
 * components/Creators.jsx - Team members section on the home page.
 *
 * What it does:
 * - Renders a grid of team member cards with profile picture, name,
 *   and links to each member's GitHub and LinkedIn profiles
 *
 * No hooks, no API calls, no state. Pure presentational component.
 *
 * Connects to:
 * - utils/creators.js  → static team member data
 * - pages/HomePage.jsx → rendered at the bottom of the page
 */

export default function Creators() {
  return (
    <div className="py-32 bg-white">
      <div className="px-6 mx-auto text-center max-w-7xl lg:px-8">
        <div className="max-w-2xl mx-auto">
          <h3 className="text-3xl font-bold tracking-tight text-[#ff9689] sm:text-4x1">
            Meet our team
          </h3>
          <p className="mt-4 text-lg leading-8 text-gray-60 text-center">
            We are a team of software engineering and IT students with a shared love for pets,
            people, and clever tech. Whether it is a playful pup at the park or a mysterious
            neighbourhood cat, we wanted to create an easy way for animal lovers to connect and
            share the cuteness.
          </p>
        </div>
        {/* Displaying team members */}
        <ul className="mt-20 mx-auto max-w-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 lg:mx-0 lg:max-w-none">
          {creators.map((member) => {
            return (
              <li key={member.name}>
                <img
                  src={member.profilepic}
                  className="w-56 mt-7 mx-auto h-56 rounded-full"
                  alt={member.name}
                />
                <h3 className="mt-6 text-gray-900 font-semibold leading-7 tracking-tight text-base">
                  {member.name}
                </h3>
                <ul className="mt-6 flex justify-center gap-x-6">
                  <li>
                    <a
                      href={member.github}
                      className="text-gray-400 hover:text-gray-500"
                      target="_blank"
                    >
                      <img class="w-[30px]" src="/github.png"></img>
                    </a>
                  </li>
                  <li>
                    <a
                      href={member.linkedin}
                      className="text-gray-400 hover:text-gray-500"
                      target="_blank"
                    >
                      <img class="w-[30px]" src="/linkedin.png"></img>
                    </a>
                  </li>
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
