const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/auth.middleware');
const { listarClientes, crearCliente, actualizarCliente, eliminarCliente } = require('../controllers/clientes.controller');

router.use(verificarToken);

router.get('/', listarClientes);
router.post('/', crearCliente);
router.put('/:id', actualizarCliente);
router.delete('/:id', eliminarCliente);

module.exports = router;
