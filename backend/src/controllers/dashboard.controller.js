const pool = require('../config/db');

const resumen = async (req, res) => {
  try {
    const [[{ total_citas }]] = await pool.query('SELECT COUNT(*) AS total_citas FROM citas');

    const [[{ citas_hoy }]] = await pool.query(
      'SELECT COUNT(*) AS citas_hoy FROM citas WHERE fecha = CURDATE()'
    );

    const [[{ citas_semana }]] = await pool.query(
      "SELECT COUNT(*) AS citas_semana FROM citas WHERE fecha BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY) AND estado != 'cancelada'"
    );

    const [[{ ingresos_mes }]] = await pool.query(
      `SELECT COALESCE(SUM(s.precio), 0) AS ingresos_mes
       FROM citas c JOIN servicios s ON s.id = c.servicio_id
       WHERE c.estado = 'completada' AND MONTH(c.fecha) = MONTH(CURDATE()) AND YEAR(c.fecha) = YEAR(CURDATE())`
    );

    const [citasPorEstado] = await pool.query(
      'SELECT estado, COUNT(*) AS cantidad FROM citas GROUP BY estado'
    );

    const [citasPorDia] = await pool.query(
      `SELECT fecha, COUNT(*) AS cantidad
       FROM citas
       WHERE fecha BETWEEN DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
       GROUP BY fecha ORDER BY fecha`
    );

    const [proximasCitas] = await pool.query(
      `SELECT c.id, c.fecha, c.hora, c.estado, cl.nombre AS cliente_nombre, s.nombre AS servicio_nombre
       FROM citas c JOIN clientes cl ON cl.id = c.cliente_id JOIN servicios s ON s.id = c.servicio_id
       WHERE c.fecha >= CURDATE() AND c.estado != 'cancelada'
       ORDER BY c.fecha, c.hora LIMIT 5`
    );

    res.json({
      total_citas,
      citas_hoy,
      citas_semana,
      ingresos_mes: Number(ingresos_mes),
      citas_por_estado: citasPorEstado,
      citas_por_dia: citasPorDia,
      proximas_citas: proximasCitas,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { resumen };
