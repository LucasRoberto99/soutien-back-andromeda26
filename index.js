require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const uid2 = require("uid2");
const SHA256 = require("crypto-js/sha256");
const encBase64 = require("crypto-js/enc-base64");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const User = mongoose.model("User", {
  username: String,
  email: String,
  token: String,
  hash: String,
  salt: String,
});

app.post("/user/signup", async (req, res) => {
  try {
    console.log(req.body);

    const token = uid2(64);
    const salt = uid2(16);
    const hash = SHA256(salt + req.body.password).toString(encBase64);

    const newUser = new User({
      username: req.body.username,
      email: req.body.email,
      token: token,
      hash: hash,
      salt: salt,
    });

    await newUser.save();

    res.status(201).json({
      username: newUser.username,
      email: newUser.email,
      token: newUser.token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log("Server started");
});
