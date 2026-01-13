const mongoose = require("mongoose");

const teacherPositionSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    des: { type: String },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "school.teacherpositions" }
);

module.exports = mongoose.model("TeacherPosition", teacherPositionSchema);