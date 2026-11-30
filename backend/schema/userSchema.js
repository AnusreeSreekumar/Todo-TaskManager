const mongoose = require("mongoose");

const userSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true},
    phone: { type: String },
    role: { type: String, enum: ['Admin', 'User'] }
})

const User = mongoose.model("user", userSchema)

module.exports =  User;