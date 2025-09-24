// db.js

// Importamos la librería 'pg' y extraemos la clase 'Pool'
const { Pool } = require('pg');

// Importamos la configuración de las variables de entorno
require('dotenv').config();

// Creamos un nuevo "pool" de conexiones a la base de datos.
// Un pool es más eficiente que una conexión única porque gestiona
// y reutiliza conexiones, mejorando el rendimiento.
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Exportamos una función 'query' que nos permitirá ejecutar consultas
// desde cualquier otra parte de nuestra aplicación.
module.exports = {
  query: (text, params) => pool.query(text, params),
};