require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User"); // change the path if your model is somewhere else

// Uses whichever variable name your .env has
const dbUrl =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  process.env.MONGO_URL ||
  process.env.DB_URI;

const people = [
  { name: "Aarav Sharma", email: "aarav@test.com", password: "patient123", role: "patient" },
  { name: "Priya Verma", email: "priya@test.com", password: "patient123", role: "patient" },
  { name: "Rahul Mehta", email: "rahul@test.com", password: "patient123", role: "patient" },
];

async function run() {
  if (!dbUrl) {
    console.log("No database URL found. Open your .env and put the variable name used for MongoDB in this file.");
    process.exit(1);
  }

  await mongoose.connect(dbUrl);

  for (const person of people) {
    const exists = await User.findOne({ email: person.email });

    if (exists) {
      console.log("Already exists:", person.name);
    } else {
      await User.create(person);
      console.log("Created:", person.name);
    }
  }

  process.exit(0);
}

run().catch((error) => {
  console.log("Failed:", error.message);
  process.exit(1);
});