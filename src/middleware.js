// src/middleware.js
import { verifyAccessToken } from './auth.js';

function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de acesso ausente ou formato incorreto' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, name: payload.name, role: payload.role };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Acesso negado: Você não possui a permissão necessária' });
    }
    return next();
  };
}

// Middleware global de tratamento de erros
function errorHandler(err, req, res, next) {
  console.error('⚠️ Erro capturado:', err.message);

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    sucesso: false,
    mensagem: err.message || 'Erro interno no servidor',
    rota: req.originalUrl,
    codigo: statusCode,
  });
}

export { authenticateJWT, authorizeRoles, errorHandler };
