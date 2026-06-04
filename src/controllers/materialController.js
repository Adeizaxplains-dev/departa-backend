const path = require('path');
const Material = require('../models/Material');
const User = require('../models/User');
const { getFileType } = require('../middleware/upload');

// @desc    Get all materials (with filters)
// @route   GET /api/materials
// @access  Public
const getMaterials = async (req, res) => {
  try {
    const { department, level, materialType, courseCode, search, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (department) query.department = new RegExp(department, 'i');
    if (level) query.level = level;
    if (materialType) query.materialType = materialType;
    if (courseCode) query.courseCode = courseCode.toUpperCase();
    if (search) query.$text = { $search: search };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const materials = await Material.find(query)
      .populate('uploadedBy', 'fullName university department avatar role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Material.countDocuments(query);

    res.status(200).json({
      success: true,
      count: materials.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      materials,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching materials.' });
  }
};

// @desc    Get single material
// @route   GET /api/materials/:id
// @access  Public
const getMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('uploadedBy', 'fullName university department avatar role');

    if (!material || !material.isActive) {
      return res.status(404).json({ success: false, message: 'Material not found.' });
    }

    res.status(200).json({ success: true, material });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching material.' });
  }
};

// @desc    Upload material
// @route   POST /api/materials/upload
// @access  Private
const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a file.' });
    }

    const { title, description, courseCode, department, level, materialType, tags } = req.body;

    const material = await Material.create({
      title,
      description,
      fileUrl: `/uploads/materials/${req.file.filename}`,
      fileName: req.file.originalname,
      fileType: getFileType(req.file.originalname),
      fileSize: req.file.size,
      uploadedBy: req.user.id,
      courseCode: courseCode ? courseCode.toUpperCase() : undefined,
      department: department || req.user.department,
      university: req.body.university || req.user.university,
      level: level || 'General',
      materialType,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
    });

    // Update user's materials count
    await User.findByIdAndUpdate(req.user.id, { $inc: { materialsCount: 1 } });

    await material.populate('uploadedBy', 'fullName university department avatar role');

    res.status(201).json({ success: true, material });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, message: 'Error uploading material.' });
  }
};

// @desc    Download material (increment download count)
// @route   GET /api/materials/:id/download
// @access  Private
const downloadMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material || !material.isActive) {
      return res.status(404).json({ success: false, message: 'Material not found.' });
    }

    // Increment download count
    material.downloads += 1;
    await material.save({ validateBeforeSave: false });

    // Build full file path
    const filePath = path.join(__dirname, '../../', material.fileUrl);

    res.download(filePath, material.fileName, (err) => {
      if (err) {
        res.status(500).json({ success: false, message: 'Error downloading file.' });
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error processing download.' });
  }
};

// @desc    Like / Unlike material
// @route   PUT /api/materials/:id/like
// @access  Private
const likeMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });

    const alreadyLiked = material.likes.includes(req.user.id);

    if (alreadyLiked) {
      material.likes.pull(req.user.id);
      material.likesCount = Math.max(0, material.likesCount - 1);
    } else {
      material.likes.push(req.user.id);
      material.likesCount += 1;
    }

    await material.save();
    res.status(200).json({ success: true, liked: !alreadyLiked, likesCount: material.likesCount });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error liking material.' });
  }
};

// @desc    Delete material
// @route   DELETE /api/materials/:id
// @access  Private (uploader or admin)
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });

    if (material.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    material.isActive = false;
    await material.save();

    await User.findByIdAndUpdate(req.user.id, { $inc: { materialsCount: -1 } });

    res.status(200).json({ success: true, message: 'Material deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting material.' });
  }
};

// @desc    Get popular materials
// @route   GET /api/materials/popular
// @access  Public
const getPopularMaterials = async (req, res) => {
  try {
    const materials = await Material.find({ isActive: true })
      .populate('uploadedBy', 'fullName university department avatar')
      .sort({ downloads: -1, likesCount: -1 })
      .limit(10);

    res.status(200).json({ success: true, materials });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching popular materials.' });
  }
};

module.exports = {
  getMaterials, getMaterial, uploadMaterial, downloadMaterial,
  likeMaterial, deleteMaterial, getPopularMaterials,
};
