const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { resumen } = require('../controllers/dashboard.controller');

router.use(verificarToken);
router.get('/', resumen);

module.exports = router;
