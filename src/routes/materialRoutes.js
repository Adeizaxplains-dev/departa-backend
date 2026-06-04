const express = require('express');
const router = express.Router();
const {
  getMaterials, getMaterial, uploadMaterial, downloadMaterial,
  likeMaterial, deleteMaterial, getPopularMaterials,
} = require('../controllers/materialController');
const { protect } = require('../middleware/auth');
const { uploadMaterial: uploadMiddleware } = require('../middleware/upload');

router.get('/popular', getPopularMaterials);
router.get('/', getMaterials);
router.get('/:id', getMaterial);
router.post('/upload', protect, uploadMiddleware.single('file'), uploadMaterial);
router.get('/:id/download', protect, downloadMaterial);
router.put('/:id/like', protect, likeMaterial);
router.delete('/:id', protect, deleteMaterial);

module.exports = router;
