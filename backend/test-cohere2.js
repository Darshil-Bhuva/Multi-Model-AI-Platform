const axios = require('axios');
require('dotenv').config();

async function run() {
  try {
    const res = await axios.post(
      "https://api.cohere.com/v1/chat",
      { message: "hello", model: "command" },
      { headers: { Authorization: `Bearer ${process.env.COHERE_API_KEY}` } }
    );
    console.log("SUCCESS:", res.data);
  } catch(e) {
    if (e.response) {
      console.log("RESPONSE ERROR:", e.response.status, e.response.data);
    } else {
      console.log("NETWORK ERROR:", e.message);
    }
  }
}
run();
