const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();

// Import User model
const User = require("./models/User");

// Middleware
app.use(cors());
app.use(express.json());

// ✅ MongoDB Atlas Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Atlas connected"))
  .catch(err => console.log("❌ Connection error:", err));


// 📥 Registration Route
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, mobile_number } = req.body;

    // 🔍 Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 🔢 Generate auto-increment ID
    const lastUser = await User.findOne().sort({ id: -1 });

    const newId = (lastUser?.id || 0) + 1;

    // 🔐 Hash password
    console.log("Plain password:", password); // debug
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("Hashed password:", hashedPassword); // debug
    console.log("Hashed password type:", typeof hashedPassword); // debug

    // 👤 Create new user
    const newUser = new User({
      id: newId,
      name,
      email,
      password: hashedPassword,
      mobile_number
    });

    // 💾 Save to DB
    await newUser.save();

    console.log("Saved user:", newUser); // debug
    console.log("Saved password field:", newUser.password); // debug
    console.log("Saved password type:", typeof newUser.password); // debug

    res.status(201).json({
      message: "User registered successfully",
      user: newUser
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// 🔓 Login Route
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 🔍 Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // 🔍 Find user by email
    const user = await User.findOne({ email });
    console.log("Found user:", user); // debug
    console.log("Retrieved password:", user?.password); // debug
    console.log("Retrieved password type:", typeof user?.password); // debug
    console.log("Retrieved password length:", user?.password?.length); // debug
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // 🔐 Compare passwords
    console.log("Input password:", password); // debug
    console.log("Input password type:", typeof password); // debug
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log("bcrypt.compare inputs - plain:", password, "hash:", user.password); // debug
    console.log("Password valid:", isPasswordValid); // debug

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // ✅ Login successful
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile_number: user.mobile_number
      }
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// 🧪 Optional: Get all users (for testing)
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// 🚀 Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});