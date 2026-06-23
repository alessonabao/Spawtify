import { it, expect, beforeAll, beforeEach, afterAll, describe } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { UserInfo, Animals, Spots, Areas } from "../src/data/DB_schemas.js";

let mongod;

const mockUser = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  email: "test@example.com",
  name: "Test User",
  userName: "testuser",
  ph_number: "1234567890",
  password: "hashedpassword123",
  address: {
    streetAddress: "123 Test St",
    city: "Testville",
    postCode: 9999,
    coordinates: [174.7633, -36.8485]
  },
  profile_picture: "http://example.com/pic.jpg"
};

const mockAnimal = {
  species: "Cat",
  colour: "Black",
  name: "Shadow",
  userName: mockUser._id,
  description: "Friendly stray",
  photo: "http://example.com/cat.jpg"
};

const mockSpot = {
  time: new Date(),
  location: {
    type: "Point",
    coordinates: [174.7645, -36.8489]
  },
  user_id: mockUser._id,
  species: "Dog",
  breed: "Labrador",
  description: "Seen near park",
  confirmed: 1,
  pic: "http://example.com/dog.jpg"
};

const mockArea = {
  name: "Central Park",
  location: {
    type: "Point",
    coordinates: [174.7650, -36.8490]
  }
};

beforeAll(async () => {
  console.log(">> Creating MongoMemoryServer...");
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  console.log(">> MongoDB connected.");
}, 30000);

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  await UserInfo.create(mockUser);
  await Animals.create(mockAnimal);
  await Spots.create(mockSpot);
  await Areas.create(mockArea);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("MongoDB model tests", () => {
  it("gets user info", async () => {
    const user = await UserInfo.findOne({ userName: "testuser" });
    expect(user).toBeTruthy();
    expect(user.email).toBe("test@example.com");
  });

  it("gets animal and references user", async () => {
    const animal = await Animals.findOne({ species: "Cat" }).populate("userName");
    expect(animal).toBeTruthy();
    expect(animal.userName.userName).toBe("testuser");
  });

  it("gets spot and references user", async () => {
    const spot = await Spots.findOne({ species: "Dog" }).populate("user_id");
    expect(spot).toBeTruthy();
    expect(spot.user_id.userName).toBe("testuser");
  });

  it("gets area and checks coordinates", async () => {
    const area = await Areas.findOne({ name: "Central Park" });
    expect(area).toBeTruthy();
    expect(area.location.coordinates).toEqual([174.7650, -36.8490]);
  });
});
