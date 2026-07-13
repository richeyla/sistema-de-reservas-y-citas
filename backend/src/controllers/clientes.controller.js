const pool = require('../config/db');

const listarClientes = async (req, res) => {
  try {
    const [clientes] = await pool.query('SELECT * FROM clientes ORDER BY nombre');
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const crearCliente = async (req, res) => {
  try {
    const { nombre, email, telefono, notas } = req.body;

    if (!nombre) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    const [result] = await pool.query(
      'INSERT INTO clientes (nombre, email, telefono, notas) VALUES (?, ?, ?, ?)',
      [nombre, email || null, telefono || null, notas || null]
    );

    res.status(201).json({ message: 'Cliente creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const actualizarCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, email, telefono, notas } = req.body;

    const [existe] = await pool.query('SELECT id FROM clientes WHERE id = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    await pool.query(
      'UPDATE clientes SET nombre = ?, email = ?, telefono = ?, notas = ? WHERE id = ?',
      [nombre, email || null, telefono || null, notas || null, id]
    );

    res.json({ message: 'Cliente actualizado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const eliminarCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM clientes WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listarClientes, crearCliente, actualizarCliente, eliminarCliente };
