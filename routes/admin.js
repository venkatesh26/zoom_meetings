const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Users management
router.get('/users/list', authMiddleware, adminOnly, adminController.listUsers);
router.post('/users/add', authMiddleware, adminOnly, adminController.addUser);
router.put('/users/edit/:id', authMiddleware, adminOnly, adminController.editUser);

// Zoom meetings
router.get('/zoom_meetings/list', authMiddleware, adminOnly, adminController.listZoom);
router.post('/zoom_meetings/add', authMiddleware, adminOnly, adminController.addZoom);
router.put('/zoom_meetings/edit/:id', authMiddleware, adminOnly, adminController.editZoom);
router.post('/zoom_meetings/delete/:id', authMiddleware, adminOnly, adminController.deleteZoom);


// Zoom Support meetings
router.get('/zoom_support_meetings/list', authMiddleware, adminOnly, adminController.listSupportZoom);
router.post('/zoom_support_meetings/add', authMiddleware, adminOnly, adminController.addSupportZoom);
router.put('/zoom_support_meetings/edit/:id', authMiddleware, adminOnly, adminController.editSupportZoom);
router.post('/zoom_support_meetings/delete/:id', authMiddleware, adminOnly, adminController.deleteSupportZoom);

// Video links
router.get('/video_links/list', authMiddleware, adminOnly, adminController.listVideos);
router.post('/video_links/add', authMiddleware, adminOnly, adminController.addVideo);
router.put('/video_links/edit/:id', authMiddleware, adminOnly, adminController.editVideo);
router.post('/video_links/delete/:id', authMiddleware, adminOnly, adminController.deleteVideo);


// Subscription List
router.get('/subscriptions/list', authMiddleware, adminOnly, adminController.listSubscriptions);


// Payment links
router.get('/payments/list', authMiddleware, adminOnly, adminController.listPayments);

// Dashboard API
router.get('/dashboard', authMiddleware, adminOnly, adminController.dashboard);

module.exports = router;
