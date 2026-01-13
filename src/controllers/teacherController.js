const mongoose = require("mongoose");
const Teacher = require("../models/Teacher");
const User = require("../models/User");

exports.getTeachers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Lấy tất cả giáo viên (bao gồm cả đã xóa để hiển thị đầy đủ)
    // Nếu muốn chỉ hiển thị chưa xóa, thay đổi query thành { isDeleted: false }
    const total = await Teacher.countDocuments();
    const teachers = await Teacher.find()
      .skip(skip)
      .limit(limit)
      .populate("userId")
      .populate("teacherPositionsId");

    // Format response với toàn bộ thông tin theo yêu cầu
    const result = teachers
      .filter(t => t.userId !== null) // Loại bỏ những teacher có user đã bị xóa
      .map(t => ({
        _id: t._id, // ID để edit
        code: t.code, // Mã GV
        name: t.userId?.name, // Tên
        email: t.userId?.email, // Email
        phone: t.userId?.phoneNumber, // SĐT
        status: t.isActive ? "active" : "inactive", // Trạng thái hoạt động
        address: t.userId?.address, // Địa chỉ
        positions: t.teacherPositionsId?.map(p => ({
          _id: p._id,
          code: p.code,
          name: p.name,
          des: p.des
        })) || [], // Vị trí công tác
        education: t.degrees?.join(", ") || "" // Học vấn (trình độ, trường theo học)
      }));

    res.json({
      data: result,
      pagination: {
        page,
        limit,
        total, // Tổng số giáo viên chưa bị xóa
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate("userId")
      .populate("teacherPositionsId");
    
    if (!teacher) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    res.json({
      code: teacher.code,
      name: teacher.userId?.name,
      email: teacher.userId?.email,
      phone: teacher.userId?.phoneNumber,
      identity: teacher.userId?.identity,
      status: teacher.isActive ? "active" : "inactive",
      address: teacher.userId?.address,
      dob: teacher.userId?.dob,
      startDate: teacher.startDate,
      positions: teacher.teacherPositionsId?.map(p => ({
        code: p.code,
        name: p.name,
        des: p.des
      })) || [],
      education: teacher.degrees?.join(", ") || ""
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTeacher = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, dob, identity, startDate, degrees, positions } = req.body;

    // Validate email không trùng
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email đã tồn tại" });
    }

    // Sinh code ngẫu nhiên 10 chữ số, đảm bảo không trùng
    let code;
    let isUnique = false;
    while (!isUnique) {
      code = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
      const existing = await Teacher.findOne({ code });
      if (!existing) {
        isUnique = true;
      }
    }

    // Tạo user trước
    const user = new User({
      name,
      email,
      phoneNumber,
      address,
      dob,
      identity,
      role: "TEACHER"
    });
    await user.save();

    // T ạo teacher
    const teacher = new Teacher({
      code,
      userId: user._id,
      startDate,
      degrees: degrees || [],
      teacherPositionsId: positions || [],
      isActive: true,
      isDeleted: false
    });
    await teacher.save();

    // Query lại để populate
    const populatedTeacher = await Teacher.findById(teacher._id)
      .populate("userId")
      .populate("teacherPositionsId");

    res.status(201).json({
      code: populatedTeacher.code,
      name: populatedTeacher.userId?.name,
      email: populatedTeacher.userId?.email,
      phone: populatedTeacher.userId?.phoneNumber,
      identity: populatedTeacher.userId?.identity,
      status: populatedTeacher.isActive ? "active" : "inactive",
      address: populatedTeacher.userId?.address,
      positions: populatedTeacher.teacherPositionsId?.map(p => ({
        code: p.code,
        name: p.name,
        des: p.des
      })) || [],
      education: populatedTeacher.degrees?.join(", ") || ""
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateTeacher = async (req, res) => {
  try {
    const { name, email, phoneNumber, address, dob, identity, startDate, degrees, positions, isActive } = req.body;
    
    const teacher = await Teacher.findById(req.params.id).populate("userId");
    if (!teacher) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    // Update user information
    if (teacher.userId) {
      const userUpdate = {};
      if (name !== undefined) userUpdate.name = name;
      if (email !== undefined) userUpdate.email = email;
      if (phoneNumber !== undefined) userUpdate.phoneNumber = phoneNumber;
      if (address !== undefined) userUpdate.address = address;
      if (dob !== undefined) userUpdate.dob = dob;
      if (identity !== undefined) userUpdate.identity = identity;
      
      await User.findByIdAndUpdate(teacher.userId._id, userUpdate);
    }

    // Update teacher information
    const teacherUpdate = {};
    if (startDate !== undefined) teacherUpdate.startDate = startDate;
    if (degrees !== undefined) teacherUpdate.degrees = degrees;
    if (positions !== undefined) teacherUpdate.teacherPositionsId = positions;
    if (isActive !== undefined) teacherUpdate.isActive = isActive;
    
    await Teacher.findByIdAndUpdate(req.params.id, teacherUpdate, { new: true });

    // Query lại để populate và trả về đầy đủ thông tin
    const updatedTeacher = await Teacher.findById(req.params.id)
      .populate("userId")
      .populate("teacherPositionsId");

    res.json({
      code: updatedTeacher.code,
      name: updatedTeacher.userId?.name,
      email: updatedTeacher.userId?.email,
      phone: updatedTeacher.userId?.phoneNumber,
      identity: updatedTeacher.userId?.identity,
      status: updatedTeacher.isActive ? "active" : "inactive",
      address: updatedTeacher.userId?.address,
      positions: updatedTeacher.teacherPositionsId?.map(p => ({
        code: p.code,
        name: p.name,
        des: p.des
      })) || [],
      education: updatedTeacher.degrees?.join(", ") || ""
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTeacher = async (req, res) => {
  try {
    await Teacher.findByIdAndUpdate(req.params.id, { isDeleted: true });
    res.json({ message: "Teacher deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};