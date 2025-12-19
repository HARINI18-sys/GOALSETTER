const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const path = require("path");

const User = require("./models/User");
const Goal = require("./models/Goal");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/goaltracker")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

/* SIGNUP */
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await new User({ username, password: hashed }).save();
  res.redirect("/login.html");
});

/* LOGIN */
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.send("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.send("Wrong password");

  res.redirect(`/dashboard.html?userId=${user._id}`);
});

/* ADD GOAL */
app.post("/add-goal", async (req, res) => {
  const { goalText, userId } = req.body;
  await new Goal({ goalText, userId }).save();
  res.redirect(`/dashboard.html?userId=${userId}`);
});

/* GET GOALS */
app.get("/goals/:userId", async (req, res) => {
  const goals = await Goal.find({ userId: req.params.userId });
  res.json(goals);
});

/* COMPLETE GOAL */
app.post("/update-status", async (req, res) => {
  const { goalId, userId } = req.body;
  await Goal.findByIdAndUpdate(goalId, { status: "Completed" });
  res.redirect(`/dashboard.html?userId=${userId}`);
});

/* DELETE GOAL */
app.post("/delete-goal", async (req, res) => {
  const { goalId, userId } = req.body;
  await Goal.findByIdAndDelete(goalId);
  res.redirect(`/dashboard.html?userId=${userId}`);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
