// testCloudinary2.js
// Cloudinary says "403" but hides the real reason.
// This test sends the upload by hand and prints EXACTLY what Cloudinary answers.
// Run it from the backend folder with:   node testCloudinary2.js
// You can delete this file afterwards.

require("dotenv").config();
const cloudinary = require("./config/cloudinary");

// A tiny 1x1 picture, only used for testing
const TINY_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

async function run() {
  console.log("Node version:", process.version);

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const timestamp = Math.round(Date.now() / 1000);

  // The signature proves that the request comes from us
  const signature = cloudinary.utils.api_sign_request(
    { timestamp: timestamp },
    process.env.CLOUDINARY_API_SECRET
  );

  const form = new FormData();
  form.append("file", TINY_IMAGE);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("signature", signature);

  const url = "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload";
  const response = await fetch(url, { method: "POST", body: form });
  const text = await response.text();

  console.log("");
  console.log("Status        :", response.status);
  console.log("x-cld-error   :", response.headers.get("x-cld-error"));
  console.log("Content-Type  :", response.headers.get("content-type"));
  console.log("Server        :", response.headers.get("server"));
  console.log("Body (first 400 characters):");
  console.log(text.slice(0, 400));

  // If it worked, delete the test picture again
  if (response.ok) {
    const result = JSON.parse(text);
    await cloudinary.uploader.destroy(result.public_id);
    console.log("");
    console.log("Upload WORKED and the test picture was deleted.");
  }
}

run().catch((e) => console.log("Request failed:", e.message));