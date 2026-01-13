const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String },
    address: { type: String },
    dob: { type: Date },
    identity: { type: String },
    role: { type: String, default: "teacher" },
    isDeleted: { type: Boolean, default: false },
    accountId: { type: mongoose.Schema.Types.ObjectId }
  },
  { timestamps: true, collection: "school.users" }
);

module.exports = mongoose.model("User", userSchema);