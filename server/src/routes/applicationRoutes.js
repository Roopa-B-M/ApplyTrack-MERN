const router = require('express').Router();
const c = require('../controllers/applicationController');
const auth = require('../middleware/auth');

// Every applications route requires a valid Bearer token.
router.use(auth);

// '/stats/summary' must be declared before '/:id' so "stats" is not read as an ID.
router.get('/stats/summary', c.getStats);
router.route('/').get(c.getApplications).post(c.createApplication);
router.route('/:id').get(c.getApplication).put(c.updateApplication).delete(c.deleteApplication);

module.exports = router;
