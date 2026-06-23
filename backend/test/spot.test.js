import dotenv from "dotenv";
dotenv.config();

import { beforeAll, beforeEach, afterAll, describe, it, expect } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import { MongoMemoryServer } from "mongodb-memory-server";

import { Spots } from "../src/data/DB_schemas.js";
import spotRoutes from "../src/routes/api-spots.js";

let mongod;
let app;

const spot1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  time: new Date(),
  location: {
    type: "Point",
    coordinates: [174.763, -36.848]
  },
  user_id: new mongoose.Types.ObjectId("000000000000000000000011"),
  species: "Cat",
  breed: "Tabby",
  description: "Spotted near the park",
  confirmed: 2,
  pic: "http://example.com/cat.jpg"
};

const spot2 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  time: new Date(),
  location: {
    type: "Point",
    coordinates: [174.765, -36.850]
  },
  user_id: new mongoose.Types.ObjectId("000000000000000000000012"),
  species: "Dog",
  breed: "Labrador",
  description: "Seen outside the store",
  confirmed: 0,
  pic: "http://example.com/dog.jpg"
};

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  app = express();
  app.use(express.json());
  app.use("/spots", spotRoutes);
});

beforeEach(async () => {
  await Spots.deleteMany({});
  await Spots.insertMany([spot1, spot2]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("Spot API Routes", () => {
  it("GET /spots - returns spots from last 6 months", async () => {
    const res = await request(app).get("/spots").expect(200);
    expect(res.body.length).toBe(2);
  });

  it("GET /spots/:id - returns a specific spot", async () => {
    const res = await request(app).get(`/spots/${spot1._id}`).expect(200);
    expect(res.body.species).toBe("Cat");
  });

  it("GET /spots/:id - returns 404 if spot not found", async () => {
    await request(app).get(`/spots/0000000000000000000000ff`).expect(404);
  });

  it("POST /spots - creates a new spot", async () => {
    const newSpot = {
      time: new Date(),
      location: {
        type: "Point",
        coordinates: [174.777, -36.855]
      },
      user_id: new mongoose.Types.ObjectId(),
      species: "Bird",
      breed: "Sparrow",
      description: "Chirping loudly",
      confirmed: 0,
      pic: "http://example.com/bird.jpg"
    };

    const res = await request(app)
      .post("/spots")
      .send({ newSpot })
      .expect(201);

    expect(res.body.message).toBe("Spot saved successfully");

    const count = await Spots.countDocuments();
    expect(count).toBe(3);
  });

  it("PUT /spots/:id - increments confirmed and updates fields", async () => {
    const update = {
      confirmInfo: {
        time: new Date(),
        userinfo: new mongoose.Types.ObjectId("000000000000000000000099")
      }
    };

    const res = await request(app)
      .put(`/spots/${spot1._id}`)
      .send(update)
      .expect(200);

    expect(res.body.length).toBeGreaterThan(0);
    const updated = res.body.find(s => s._id === spot1._id.toString());
    expect(updated.confirmed).toBe(3);
  });
});
