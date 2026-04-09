const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

app.get("/", (req, res) => {
  res.send("Ration Backend Running");
});

app.post("/ration", (req, res) => {
  res.json({ message: "Ration data saved", data: req.body });
});

app.listen(5000, () => console.log("Server running on port 5000"));