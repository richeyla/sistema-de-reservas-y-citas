const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const pool = require('./config/db');

app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/clientes', require('./routes/clientes.routes'));
app.use('/api/servicios', require('./routes/servicios.routes'));
app.use('/api/citas', require('./routes/citas.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));

app.get('/', (req, res) => {
  res.json({ message: 'API Reservas funcionando' });
});

const PORT = process.env.PORT || 3005;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});

pool.getConnection()
  .then(conn => {
    console.log('Conectado a MySQL');
    conn.release();
  })
  .catch(err => console.error('Error de conexión:', err.message));
