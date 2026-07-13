const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { listarServicios, crearServicio, actualizarServicio, eliminarServicio } = require('../controllers/servicios.controller');

router.use(verificarToken);

router.get('/', listarServicios);
router.post('/', crearServicio);
router.put('/:id', actualizarServicio);
router.delete('/:id', eliminarServicio);

module.exports = router;
