const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("RAJAN AI Backend is Running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("RAJAN AI Server Started");
});
