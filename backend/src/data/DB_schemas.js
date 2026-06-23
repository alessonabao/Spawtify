import mongoose from "mongoose";
const Schema = mongoose.Schema;

//Defining a schema (table) in our DB
//No need to define id, it is created by default
//Primary keys are not needed in MongoDB, use unique: true

const userSchema = new Schema({
    email: {type: String, unique: true, required: true},
    name: {type: String},
    userName: {type: String, required: true, unique: true},
    ph_number: {type: String, unique: true},
    //Hash the password before saving it
    password: {type: String, unique: true, required: true},
    address: {
        streetAddress:String,
        city:String,
        postCode:Number,
        coordinates: {
            type: [Number],  // [longitude, latitude]
            index: '2dsphere' 
        }
    },
    area: {type: Schema.Types.ObjectId, ref:"Area"},
    profile_picture: {type: String},
});

const animalSchema = new Schema({
    userName: {type: Schema.Types.ObjectId, ref:"UserInfo",required: false},
    name: {type: String},
    species: {type: String, required: true},
    breed: {type: String},
    colour: {type: String, required: true},
    //roaming_area: {type: Schema.Types.ObjectId, ref:"Area",required: false},
    roaming_area:{
        type: {
            type: String,
            enum: ["Point"],
            required: false
        },
        coordinates: {
            type: [Number], //[longitude, latitude]
            required: false
        }
    },
    description: {type: String, required: false},
    owner: {type: Schema.Types.ObjectId, ref:"UserInfo", required: false},
    photo: {type: String, required: false}
});

const spotSchema = new Schema({
    time: {type: Date, required: true},
    location: {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: {
            type: [Number], //[longitude, latitude]
            required: true
        }
    },
    user_id: {type: Schema.Types.ObjectId, ref:"UserInfo"},
    species: {type: String},
    breed: {type: String},
    description: {type: String},
    confirmed: {type: Number, default: 0},
    pic:{type:String},
    animal_id: {type: Schema.Types.ObjectId, ref:"Animals", required: false},
});

const areaSchema = new Schema({
    name: {type: String},
    location: {
        type: {
            type: String,
            enum: ["Point"],
            required: true
        },
        coordinates: {
            type: [Number], //[longitude, latitude]
            required: true
        }
    }
});

//Create the tables using the schemas
export const UserInfo = mongoose.model("UserInfo", userSchema);
export const Animals = mongoose.model("Animals", animalSchema);
export const Spots = mongoose.model("Spots", spotSchema);
export const Areas = mongoose.model("Areas", areaSchema);