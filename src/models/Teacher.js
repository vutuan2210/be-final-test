const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    startDate: { type: Date },
    endDate: { type: Date },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    teacherPositionsId: [{ type: mongoose.Schema.Types.ObjectId, ref: "TeacherPosition" }],
    degrees: [String]
  },
  { timestamps: true, collection: "school.teachers" }
);

module.exports = mongoose.model("Teacher", teacherSchema);