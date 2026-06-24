import mongoose from "mongoose";
const Schema = mongoose.Schema;

// Defining a schema (table) in our DB
// No need to define id, it is created by default
// Primary keys are not needed in MongoDB, use unique: true

/**
 * data/DB_schemas.js - Mongoose schema and model definitions for Spawtify.
 *
 * Exports four models:
 *
 * UserInfo  → Stores registered user accounts.
 *             Fields: email (unique), userName (unique), ph_number (unique),
 *             password (hashed), address (with GeoJSON coordinates), area
 *             reference, profile_picture URL.
 *
 * Animals   → Stores registered animal profiles.
 *             Fields: owner (ref: UserInfo), species, breed, colour,
 *             roaming_area (GeoJSON Point), description, photo URL.
 *             Note: the 'userName' field also holds a UserInfo ObjectId reference
 *             despite its name.
 *
 * Spots     → Stores animal sighting records ("spawts").
 *             Fields: time, location (GeoJSON Point), user_id (ref: UserInfo),
 *             species, breed, description, confirmed count, pic URL,
 *             animal_id (optional ref: Animals).
 *
 * Areas     → Stores named geographic areas.
 *             Fields: name, location (GeoJSON Point).
 *
 * Connects to:
 * - routes/api-users.js    → uses UserInfo
 * - routes/api-spots.js    → uses Spots
 * - routes/api-areas.js    → uses Areas
 * - data/animals-dao.js    → uses Animals
 * - scripts/init-db.js     → seeds all four collections
 */

const userSchema = new Schema({
  email: { type: String, unique: true, required: true },
  name: { type: String },
  userName: { type: String, required: true, unique: true },
  ph_number: { type: String, unique: true },
  //Hash the password before saving it
  password: { type: String, unique: true, required: true },
  address: {
    streetAddress: String,
    city: String,
    postCode: Number,
    coordinates: {
      type: [Number], // [longitude, latitude]
      index: "2dsphere"
    }
  },
  area: { type: Schema.Types.ObjectId, ref: "Area" },
  profile_picture: { type: String }
});

const animalSchema = new Schema({
  userName: { type: Schema.Types.ObjectId, ref: "UserInfo", required: false }, // linked to userSchema (pet owner)
  name: { type: String },
  species: { type: String, required: true },
  breed: { type: String },
  colour: { type: String, required: true },
  roaming_area: {
    type: {
      type: String,
      enum: ["Point"],
      required: false
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: false
    }
  },
  description: { type: String, required: false },
  owner: { type: Schema.Types.ObjectId, ref: "UserInfo", required: false },
  photo: { type: String, required: false }
});

const spotSchema = new Schema({
  time: { type: Date, required: true },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  user_id: { type: Schema.Types.ObjectId, ref: "UserInfo" },
  species: { type: String },
  breed: { type: String },
  description: { type: String },
  confirmed: { type: Number, default: 0 },
  pic: { type: String },
  animal_id: { type: Schema.Types.ObjectId, ref: "Animals", required: false }
});

const areaSchema = new Schema({
  name: { type: String },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  }
});

// Create the tables using the schemas
export const UserInfo = mongoose.model("UserInfo", userSchema);
export const Animals = mongoose.model("Animals", animalSchema);
export const Spots = mongoose.model("Spots", spotSchema);
export const Areas = mongoose.model("Areas", areaSchema);
