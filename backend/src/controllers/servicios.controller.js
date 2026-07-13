const pool = require('../config/db');

const listarServicios = async (req, res) => {
  try {
    const [servicios] = await pool.query('SELECT * FROM servicios ORDER BY nombre');
    res.json(servicios);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const crearServicio = async (req, res) => {
  try {
    const { nombre, duracion_minutos, precio, descripcion } = req.body;

    if (!nombre || !duracion_minutos || precio === undefined) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    const [result] = await pool.query(
      'INSERT INTO servicios (nombre, duracion_minutos, precio, descripcion) VALUES (?, ?, ?, ?)',
      [nombre, duracion_minutos, precio, descripcion || null]
    );

    res.status(201).json({ message: 'Servicio creado', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const actualizarServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, duracion_minutos, precio, descripcion } = req.body;

    const [existe] = await pool.query('SELECT id FROM servicios WHERE id = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ message: 'Servicio no encontrado' });
    }

    await pool.query(
      'UPDATE servicios SET nombre = ?, duracion_minutos = ?, precio = ?, descripcion = ? WHERE id = ?',
      [nombre, duracion_minutos, precio, descripcion || null, id]
    );

    res.json({ message: 'Servicio actualizado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const eliminarServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM servicios WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Servicio no encontrado' });
    }
    res.json({ message: 'Servicio eliminado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listarServicios, crearServicio, actualizarServicio, eliminarServicio };
