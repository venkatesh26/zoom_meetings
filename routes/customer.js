const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const adminController = require('../controllers/adminController');


router.get('/zoom_support_meetings/list', authMiddleware, adminController.listSupportZoom);
router.get('/zoom_meetings/list', authMiddleware, adminController.listZoom);
router.get('/video_links/list', authMiddleware, adminController.listVideos);


module.exports = router;
