// index.js (Backend)

// 1. Importaciones
const express = require('express');
const db = require('./db');
const cors = require('cors');

// 2. Inicialización
const app = express();
const PORT = 3000;

// 3. Middlewares
app.use(cors());

// 4. Definición de Rutas (Endpoints)

app.get('/', (req, res) => {
  res.send('¡El servidor del backend para el monitor municipal está funcionando!');
});

// Endpoint para obtener todos los ejes calificados
app.get('/api/ejes/calificaciones', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM ejes.vw_eje_calificacion ORDER BY eje_cve');
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
});

// Endpoint para obtener las estrategias de un eje específico
app.get('/api/estrategias/:eje_cve', async (req, res) => {
  try {
    const { eje_cve } = req.params;
    const { rows } = await db.query(
      'SELECT * FROM ejes.vw_estrategia_calificacion WHERE eje_cve = $1 ORDER BY est_cve',
      [eje_cve]
    );
    res.json(rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
});

// --- 👇 NUEVO ENDPOINT PARA OBJETIVOS E INDICADORES 👇 ---
// Devuelve los objetivos y los indicadores de una estrategia específica.
app.get('/api/estrategia-detalle/:est_cve', async (req, res) => {
  try {
    const { est_cve } = req.params;

    // Consulta para los objetivos
    const objetivosPromise = db.query('SELECT oe_cve, oe_nombre FROM ejes.objetivo WHERE est_cve = $1 ORDER BY oe_cve', [est_cve]);
    
    // Consulta para los indicadores
    const indicadoresPromise = db.query('SELECT indi_cve, indi_nom, indi_meta, indi_peso, indi_califica FROM ejes.indicador WHERE est_cve = $1 ORDER BY indi_cve', [est_cve]);
    
    // Ejecutamos ambas consultas en paralelo para mayor eficiencia
    const [objetivosResult, indicadoresResult] = await Promise.all([objetivosPromise, indicadoresPromise]);

    // Devolvemos un objeto con ambas listas
    res.json({
      objetivos: objetivosResult.rows,
      indicadores: indicadoresResult.rows,
    });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error en el servidor');
  }
});


// 5. Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
