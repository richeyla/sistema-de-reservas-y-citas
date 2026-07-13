const pool = require('../config/db');

const SELECT_CITA = `
  SELECT c.id, c.fecha, c.hora, c.estado, c.notas, c.created_at,
         cl.id AS cliente_id, cl.nombre AS cliente_nombre, cl.telefono AS cliente_telefono,
         s.id AS servicio_id, s.nombre AS servicio_nombre, s.duracion_minutos, s.precio
  FROM citas c
  JOIN clientes cl ON cl.id = c.cliente_id
  JOIN servicios s ON s.id = c.servicio_id
`;

const listarCitas = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    let sql = SELECT_CITA;
    const params = [];

    if (desde && hasta) {
      sql += ' WHERE c.fecha BETWEEN ? AND ?';
      params.push(desde, hasta);
    }

    sql += ' ORDER BY c.fecha, c.hora';

    const [citas] = await pool.query(sql, params);
    res.json(citas);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const crearCita = async (req, res) => {
  try {
    const { cliente_id, servicio_id, fecha, hora, notas } = req.body;

    if (!cliente_id || !servicio_id || !fecha || !hora) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    const [cliente] = await pool.query('SELECT id FROM clientes WHERE id = ?', [cliente_id]);
    if (cliente.length === 0) {
      return res.status(400).json({ message: 'Cliente no encontrado' });
    }

    const [servicio] = await pool.query('SELECT id FROM servicios WHERE id = ?', [servicio_id]);
    if (servicio.length === 0) {
      return res.status(400).json({ message: 'Servicio no encontrado' });
    }

    const [result] = await pool.query(
      'INSERT INTO citas (cliente_id, servicio_id, fecha, hora, notas, estado) VALUES (?, ?, ?, ?, ?, ?)',
      [cliente_id, servicio_id, fecha, hora, notas || null, 'pendiente']
    );

    res.status(201).json({ message: 'Cita creada', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const actualizarCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { cliente_id, servicio_id, fecha, hora, notas } = req.body;

    const [existe] = await pool.query('SELECT id FROM citas WHERE id = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    await pool.query(
      'UPDATE citas SET cliente_id = ?, servicio_id = ?, fecha = ?, hora = ?, notas = ? WHERE id = ?',
      [cliente_id, servicio_id, fecha, hora, notas || null, id]
    );

    res.json({ message: 'Cita actualizada' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['pendiente', 'confirmada', 'completada', 'cancelada'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const [result] = await pool.query('UPDATE citas SET estado = ? WHERE id = ?', [estado, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    res.json({ message: `Cita marcada como ${estado}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { listarCitas, crearCita, actualizarCita, cambiarEstado };
