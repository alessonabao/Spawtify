import "dotenv/config";
import mongoose from "mongoose";
import { DadJoke } from "../data/schema.js";
import { UserInfo, Animals, Spots, Areas } from "../data/DB_schemas.js";

const { DB_USER, DB_PASSWORD} = process.env;
console.log(DB_USER);
console.log(DB_PASSWORD);


const DB_NAME = "test-spawtify";

const DB_CONNECTION_STRING = `mongodb+srv://${DB_USER}:${DB_PASSWORD}@spawtify.yu6g2tq.mongodb.net/${DB_NAME}?retryWrites=true&w=majority&appName=Spawtify`;
console.log("Connecting to MongoDB...");

const initDatabase = async () => {
    try {
        await mongoose.connect(DB_CONNECTION_STRING);
        console.log("Connected to MongoDB Atlas");

        await DadJoke.deleteMany({});
        console.log("Cleared existing dad jokes");
  
        const jokes = [
            { joke: "What do you call a fake noodle? An impasta!" },
            { joke: "Why did the coffee file a police report? It got mugged." },
            { joke: "How does a penguin build its house? Igloos it together." },
            { joke: "Dad, did you get a haircut? No, I got them all cut!" },
            { joke: "I would avoid the sushi if I was you. It’s a little fishy." },
            { joke: "I cannot connect to the database." },
            { joke: "How do you organize a space party? You planet." }
        ];
  
        const res = await DadJoke.insertMany(jokes);
        console.log(`Inserted ${res.length} dad jokes`);

        //Our database initialization here
        //ALL REFERENCES (Foreign keys) ARE TO BE MATCHED WITH THE ACTUAL OBJECT_ID PROVIDED BY MONGODB WHEN CREATING THE OBJECTS (INVESTIGATE)
        //All mock data generated from GPT
        
        await UserInfo.deleteMany({});
        console.log("Cleared previous user info");

        //email, name, ph_number, password, address, area, profile_picture
        const users = [
            {
                email: "jane.doe@example.com",
                name: "Jane Doe",
                userName: "JaneDoe",
                ph_number: "1234567890",
                password: "hashedpassword1",
                address: {
                  streetAddress: "123 Oak Street",
                  city: "New York",
                  postCode: 10001
                },
                area: "601c0f4e8f9b2b002f6c4b57", // reference to Area ID 
                profile_picture: "https://example.com/profile/jane.jpg"
            },
            {
                email: "john.smith@example.com",
                name: "John Smith",
                userName: "JohnSmith",
                ph_number: "0987654321",
                password: "hashedpassword2",
                address: {
                  streetAddress: "456 Elm Street",
                  city: "San Francisco",
                  postCode: 94101
                },
                area: "601c0f4e8f9b2b002f6c4b58", // reference to Area ID which
                profile_picture: "https://example.com/profile/john.jpg"
            },
            {
                "_id": {
                  "$oid": "681f06649d4c9d553be606b5"
                },
                "email": "testing@gmail.com",
                "userName": "testing",
                "ph_number": "0212345671",
                "password": "$2b$10$opB1P6/hty6/b02R2GmDU..5yz9QbgseR9/P7sfi8umBjmmE5xNdK",
                "address": {
                  "streetAddress": "321 Botany",
                  "city": "Auckland",
                  "postCode": 123
                },
                "__v": 0
            }
            
        ];

        const resUser = await UserInfo.insertMany(users);
        console.log(`Inserted ${resUser.length} users`);

        await Animals.deleteMany({});
        console.log("Cleared previous animals info");

        //user_id, name, species, breed, colour, roaming_area, description
        const animals = [
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a", // reference to User ID (Jane Doe)
                name: "Bella",
                species: "Dog",
                breed: "Golden Retriever",
                colour: "Golden",
                roaming_area: "601c0f4e8f9b2b002f6c4b57", // reference to Area ID
                description: "A friendly and energetic dog.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b", // reference to User ID (John Smith) 
                name: "Whiskers",
                species: "Cat",
                breed: "Siamese",
                colour: "Cream",
                roaming_area: "601c0f4e8f9b2b002f6c4b58", // reference to Area ID
                description: "A calm and affectionate cat.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a",
                name: "Max",
                species: "Dog",
                breed: "German Shepherd",
                colour: "Black and Tan",
                roaming_area: "601c0f4e8f9b2b002f6c4b57",
                description: "A loyal and protective guard dog.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b",
                name: "Luna",
                species: "Cat",
                breed: "Persian",
                colour: "White",
                roaming_area: "601c0f4e8f9b2b002f6c4b58",
                description: "A graceful and elegant long-haired cat.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a",
                name: "Charlie",
                species: "Dog",
                breed: "Beagle",
                colour: "Tri-color",
                roaming_area: "601c0f4e8f9b2b002f6c4b57",
                description: "An energetic and curious hunting dog.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b",
                name: "Oliver",
                species: "Cat",
                breed: "Maine Coon",
                colour: "Orange Tabby",
                roaming_area: "601c0f4e8f9b2b002f6c4b58",
                description: "A large and friendly cat with a luxurious coat.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a",
                name: "Daisy",
                species: "Dog",
                breed: "Poodle",
                colour: "White",
                roaming_area: "601c0f4e8f9b2b002f6c4b57",
                description: "An intelligent and hypoallergenic companion.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b",
                name: "Milo",
                species: "Cat",
                breed: "British Shorthair",
                colour: "Blue",
                roaming_area: "601c0f4e8f9b2b002f6c4b58",
                description: "A calm and dignified cat with a plush coat.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a",
                name: "Rocky",
                species: "Dog",
                breed: "Bulldog",
                colour: "Brindle",
                roaming_area: "601c0f4e8f9b2b002f6c4b57",
                description: "A sturdy and friendly companion with a distinctive face.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b",
                name: "Cleo",
                species: "Cat",
                breed: "Ragdoll",
                colour: "Seal Point",
                roaming_area: "601c0f4e8f9b2b002f6c4b58",
                description: "A gentle and affectionate cat that loves to be held.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5a",
                name: "Buddy",
                species: "Dog",
                breed: "Labrador Retriever",
                colour: "Chocolate",
                roaming_area: "601c0f4e8f9b2b002f6c4b57",
                description: "A friendly and outgoing family dog.",
                owner: "601c0f4e8f9b2b002f6c4b5a"
            },
            {
                user_id: "601c0f4e8f9b2b002f6c4b5b",
                name: "Nala",
                species: "Cat",
                breed: "Bengal",
                colour: "Spotted Brown",
                roaming_area: "601c0f4e8f9b2b002f6c4b58",
                description: "An active and playful cat with wild-looking spots.",
                owner: "601c0f4e8f9b2b002f6c4b5b"
            }
        ];
        const resAnimal = await Animals.insertMany(animals);
        console.log(`Inserted ${resAnimal.length} animals`);

        await Spots.deleteMany({});
        console.log("Cleared previous spots info");

        //time, location, user_id, species, breed, description
        const spots = [
            {
                time: new Date("2025-04-06T14:30:00Z"),
                location: {
                    type: "Point",
                    coordinates: [-36.852145, 174.768305]
                },
                user_id: "601c0f4e8f9b2b002f6c4b5a", // reference to User ID (Jane Doe)
                species: "Dog",
                breed: "Golden Retriever",
                description: "Saw a dog playing fetch in UoA Science Centre.",
                confirmed: 0
            },
            {
                time: new Date("2025-04-06T15:00:00Z"),
                location: {
                    type: "Point",
                    coordinates: [-36.850873, 174.765942]
                },
                user_id: "681b78cd9a4da2292c942c72", // reference to User ID (John Smith)
                species: "Cat",
                breed: "Siamese",
                description: "Spotted a Siamese cat resting on a windowsill in Albert Park.",
                confirmed: 0,
            },
            {
                time: new Date("2025-04-12T16:45:00Z"),
                location: {
                    type: "Point",
                    coordinates: [-36.848460, 174.763336]
                },
                user_id: "681b78cd9a4da2292c942c73",
                species: "Bird",
                breed: "Pigeon",
                description: "Large flock of pigeons near the fountain in Albert Park.",
                confirmed: 0
            },
        ];
        const resSpot = await Spots.insertMany(spots);
        console.log(`Inserted ${resSpot.length} spots`);

        await Areas.deleteMany({});
        console.log("Cleared previous areas info");

        //name, location
        const areas = [
            {
                name: "Central Park",
                location: {
                    type: "Point",
                    coordinates: [-73.968285, 40.785091] // Central Park coordinates
                }
            },
            {
                name: "Golden Gate Park",
                location: {
                    type: "Point",
                    coordinates: [-122.419418, 37.774929] // Golden Gate Park coordinates
                }
            }
        ];
        const resArea = await Areas.insertMany(areas);
        console.log(`Inserted ${resArea.length} areas`);
    }
    
    catch (err) {
      console.error("Seeding failed:", err);
    }
    
    finally {
        const allJokes = await DadJoke.find();
        console.log("Current dad jokes:", allJokes);

        //Our initialization here
        const allUsers = await UserInfo.find();
        const allAnimals = await Animals.find();
        const allSpots = await Spots.find();
        const allAreas = await Areas.find();
        console.log("Current data:", allUsers, allAnimals, allSpots, allAreas);
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
};

// Call the function to initialize the database
initDatabase();
