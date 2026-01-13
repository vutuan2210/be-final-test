const TeacherPosition = require("../models/TeacherPosition");

exports.getPositions = async (req, res) => {
  try {
    // Lấy toàn bộ danh sách các vị trí công tác (bao gồm cả đã xóa)
    const positions = await TeacherPosition.find()
      .sort({ createdAt: -1 }); // Sắp xếp theo thời gian tạo mới nhất

    // Format response với toàn bộ thông tin
    const result = positions.map(position => ({
      _id: position._id,
      code: position.code,
      name: position.name,
      des: position.des,
      isActive: position.isActive,
      isDeleted: position.isDeleted,
      createdAt: position.createdAt,
      updatedAt: position.updatedAt
    }));

    res.json({
      data: result,
      total: result.length
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.createPosition = async (req, res) => {
  try {
    const { code, name, des, isActive } = req.body;

    // Validate các trường bắt buộc
    if (!code || !name) {
      return res.status(400).json({ error: "Code và name là bắt buộc" });
    }

    // Kiểm tra code đã tồn tại chưa (duy nhất)
    const existingPosition = await TeacherPosition.findOne({ code });
    if (existingPosition) {
      return res.status(400).json({ error: "Code đã tồn tại" });
    }

    // Tạo mới vị trí công tác
    const position = new TeacherPosition({
      code,
      name,
      des: des || "",
      isActive: isActive !== undefined ? isActive : true,
      isDeleted: false
    });

    await position.save();

    // Trả về thông tin vị trí vừa tạo
    res.status(201).json({
      _id: position._id,
      code: position.code,
      name: position.name,
      des: position.des,
      isActive: position.isActive,
      isDeleted: position.isDeleted,
      createdAt: position.createdAt,
      updatedAt: position.updatedAt
    });
  } catch (err) {
    console.error("Error:", err);
    
    // Xử lý lỗi duplicate key từ MongoDB
    if (err.code === 11000) {
      return res.status(400).json({ error: "Code đã tồn tại" });
    }
    
    res.status(500).json({ error: err.message });
  }
};