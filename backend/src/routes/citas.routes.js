const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { listarCitas, crearCita, actualizarCita, cambiarEstado } = require('../controllers/citas.controller');

router.use(verificarToken);

router.get('/', listarCitas);
router.post('/', crearCita);
router.put('/:id', actualizarCita);
router.patch('/:id/estado', cambiarEstado);

module.exports = router;
