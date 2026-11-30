const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../schema/userSchema.js");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const authorization = require("../middleware/auth.js");

const userRoute = express.Router();

userRoute.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    const hashpwd = await bcrypt.hash(password, 10);

    const userExist = await User.findOne({ email: email });
    if (userExist) {
      console.log("User already registered");
      return res.status(400).json({ message: "Already registered User" });
    } else {
      const newUser = await User.create({
        name: name,
        email: email,
        password: hashpwd,
        phone: phone,
        role: role,
      });
      await newUser.save();
      console.log("User successfully registered");
      return res.status(201).json({ message: newUser });
    }
  } catch (error) {
    console.log("CreateUser error: ", error);
    return res.status(500).json({ message: error });
  }
});

userRoute.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const secretkey = process.env.JWT_SECRET_KEY;
    const userExist = await User.findOne({ email: email });
    if (!userExist) {
      console.log("User is not registered");
      return res.status(400).json({ message: "User is not registered" });
    } else {
      const verifypwd = await bcrypt.compare(password, userExist.password); //verify the password sent from frontend
      if (verifypwd) {
        const token = jwt.sign(
          { Email: userExist.email, Role: userExist.role, _id: userExist._id }, //generates jwt token
          secretkey,
          { expiresIn: "1h" },
        );
        if (!token) {
          console.log("Token not created");
          return res.status(401).json({ message: "Token not created" });
        }
        res.cookie("authtoken", token, { httpOnly: true });
        console.log("Log in success");
        return res.status(200).json({ message: "User logged in" });
      }
      console.log("Incorrect password")
      return res.status(401).json({message: "Incorrect password"})
    }
  } catch (error) {
    console.log("LoginUser error: ", error);
    return res.status(500).json({ message: "LoginUser: ", error });
  }
});

userRoute.get("/me", authorization, (req,res) => {
  try {
    return res.json({message: 'Logged in User details: ',
      "user": req.userId,
      "email": req.email,
      "role": req.role
    })
    
  } catch (error) {
    console.log("Authentication error: ", error)
    return res.status(500).json({ message: "Authentication error ", error})
  }
})

userRoute.get("/allUsers", authorization, async (req, res) => {
  try {
    const role = req.role;
    if(role == 'Admin'){
      const users = await User.find().select("name email role");
      console.log("User list is retrieved");
      return res.status(200).json({ message: "Retrieved list of users",
        result: users
      })
    }
    console.log("Not authorized user");
    return res.status(403).json({ message: "Access denied. Admin privileges required."});
  } catch (error) {
    console.log("All Users error: ", error);
    return res.status(500).json({ message: "All Users: ", error });
  }
});


userRoute.patch("/updateUser/:id", authorization, async (req, res) => {
  try {
    const id = req.params.id;
    const { password, role, email } = req.body;

    // 1. Validate user ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // 2. Check whether the target user exists
    const userExist = await User.findOne({ _id: id });

    if (!userExist) {
      return res.status(404).json({ message: "User not found" });
    }

    // 3. Authorization check
    const isOwner = id === req.userId;
    const isAdmin = req.role === "Admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Forbidden: You cannot update this user's details"
      });
    }

    // 4. Prepare update object
    const updateData = {};

    if (Object.hasOwn(req.body, "password")) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    if (Object.hasOwn(req.body, "email")) {
      updateData.email = email;
    }

    // Only Admin can update roles
    if (isAdmin && Object.hasOwn(req.body, "role")) {
      updateData.role = role;
    }

    // 5. Prevent empty updates
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "No permitted fields provided for update"
      });
    }

    // 6. Update user
    const updatedUser = await User.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    return res.status(200).json({
      message: "User details updated successfully",
      result: updatedUser
    });

  } catch (error) {
    console.log("Update Users error:", error);

    return res.status(500).json({
      message: "Update Users error",
      error: error.message
    });
  }
});


userRoute.post("/logout", (req, res) => {
  try {
    res.clearCookie("authtoken", {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/"
    });

    return res.status(200).json({
      message: "Logged out successfully"
    });

  } catch (error) {
    console.log("Logout error:", error);

    return res.status(500).json({
      message: "Unable to logout"
    });
  }
});


module.exports = userRoute;
