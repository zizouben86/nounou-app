const router = require('express').Router();
const controller = require('./users.controller');
const { authenticate, authorize } = require('../../middlewares/auth.middleware');
const upload = require('../../middlewares/upload.middleware');

// Toutes les routes ci-dessous nécessitent d'être connecté
router.use(authenticate);

// Profil de l'utilisateur connecté
router.get('/me', controller.getMe);
router.put('/me', controller.updateMe);

// Upload de l'avatar
router.post('/me/avatar', upload.single('avatar'), controller.uploadAvatar);

// Enfants (parents uniquement)
router.post('/me/children', authorize('PARENT'), controller.addChild);
router.delete('/me/children/:childId', authorize('PARENT'), controller.deleteChild);

// Push token (pour les notifications)
router.post('/push-token', controller.savePushToken);

// ⚠️ Cette route DOIT être en dernier (sinon elle capture /push-token etc.)
router.get('/:id', controller.getUserById);

module.exports = router;