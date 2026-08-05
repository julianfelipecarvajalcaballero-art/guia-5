const express = require('express');
const app = express();
const PORT = 3000;

// ==========================================
// MIDDLEWARE INCORPORADO: Parseo de JSON
// ==========================================
app.use(express.json());

// ==========================================
// 1. MIDDLEWARE GLOBAL DE AUDITORIA (LOGGER)
// ==========================================
const auditLogger = (req, res, next) => {
    const startTime = Date.now();
    const timestamp = new Date().toISOString();

    res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(
            `[${timestamp}] METODO: ${req.method} | URL: ${req.url} | ESTADO: ${res.statusCode} | DURACION: ${duration}ms`
        );
    });

    next();
};

app.use(auditLogger);

// ==========================================
// 2. MIDDLEWARE ESPECIFICO: VALIDAR USUARIO
// ==========================================
const validarUsuario = (req, res, next) => {
    const { nombre, correo, edad } = req.body;
    const errores = [];

    // Validacion 1: nombre (string no vacio)
    if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
        errores.push("El campo 'nombre' es requerido y no puede estar vacio.");
    }

    // Validacion 2: correo (formato valido de email)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!correo || typeof correo !== 'string' || !emailRegex.test(correo)) {
        errores.push("El campo 'correo' debe tener un formato de email valido (ej. usuario@dominio.com).");
    }

    // Validacion 3: edad (numero entero >= 18)
    if (
        edad === undefined || 
        edad === null || 
        typeof edad !== 'number' || 
        !Number.isInteger(edad) || 
        edad < 18
    ) {
        errores.push("El campo 'edad' debe ser un numero entero mayor o igual a 18 anos.");
    }

    // Decision: Continuar o rechazar
    if (errores.length > 0) {
        return res.status(400).json({
            error: "Error de validacion en los datos de entrada",
            detalles: errores
        });
    }

    next();
};

// ==========================================
// 3. ENDPOINT POST /api/usuarios
// ==========================================
app.post('/api/usuarios', validarUsuario, (req, res) => {
    const { nombre, correo, edad } = req.body;

    const nuevoUsuario = {
        id: Math.floor(Math.random() * 10000) + 1,
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        edad: edad,
        creadoEn: new Date().toISOString()
    };

    res.status(201).json({
        mensaje: "Usuario creado exitosamente",
        usuario: nuevoUsuario
    });
});

// ==========================================
// RUTA DE PRUEBA ADICIONAL (GET)
// ==========================================
app.get('/api/usuarios', (req, res) => {
    res.json({ 
        mensaje: "Endpoint para listar usuarios",
        nota: "Este endpoint solo pasa por el middleware global de logs" 
    });
});

// ==========================================
// MIDDLEWARE 404
// ==========================================
app.use((req, res) => {
    res.status(404).json({ 
        error: "Ruta no encontrada",
        metodo: req.method,
        url: req.url 
    });
});

// ==========================================
// INICIO DEL SERVIDOR
// ==========================================
app.listen(PORT, () => {
    console.log('===========================================================');
    console.log('  SERVIDOR EXPRESS - GUIA 5 MIDDLEWARES');
    console.log('  ADSO | SENA CGMLTI');
    console.log(`  Escuchando en: http://localhost:${PORT}`);
    console.log('===========================================================');
    console.log('  Endpoints disponibles:');
    console.log(`    GET  http://localhost:${PORT}/api/usuarios`);
    console.log(`    POST http://localhost:${PORT}/api/usuarios`);
    console.log('===========================================================')})