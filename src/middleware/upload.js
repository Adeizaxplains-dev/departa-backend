const multer = require('multer');
const path = require('path');

// Storage for academic materials
const materialStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/materials/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `material-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

// Storage for profile avatars
const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `avatar-${req.user.id}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

// File type filters
const materialFileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.mp4', '.png', '.jpg', '.jpeg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${ext} is not allowed. Accepted: PDF, DOC, DOCX, PPT, PPTX, MP4, Images`), false);
  }
};

const imageFileFilter = (req, file, cb) => {
  const allowed = ['.png', '.jpg', '.jpeg', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed for avatars'), false);
  }
};

// Get file type category from extension
const getFileType = (filename) => {
  const ext = path.extname(filename).toLowerCase();
  const types = {
    '.pdf': 'pdf',
    '.doc': 'doc', '.docx': 'docx',
    '.ppt': 'ppt', '.pptx': 'pptx',
    '.mp4': 'video',
    '.png': 'image', '.jpg': 'image', '.jpeg': 'image',
  };
  return types[ext] || 'other';
};

const uploadMaterial = multer({
  storage: materialStorage,
  fileFilter: materialFileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
});

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB for avatars
});

module.exports = { uploadMaterial, uploadAvatar, getFileType };
