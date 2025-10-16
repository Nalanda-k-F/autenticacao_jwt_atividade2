// src/routes/api.routes.js
import express from 'express';
import { authenticateJWT, authorizeRoles } from '../middleware.js';

const router = express.Router();

// Rota 1: Acessível por qualquer usuário autenticado (role: usuario, moderador, admin)
router.get('/perfil', authenticateJWT, (req, res) => {
  return res.json({ 
    message: 'Bem-vindo ao seu perfil autenticado.',
    seu_acesso: req.user.role,
    dados: { id: req.user.id, nome: req.user.name }
  });
});

// Rota 2: Acessível APENAS por 'admin' (GET /api/usuarios)
router.get('/usuarios', authenticateJWT, authorizeRoles('admin'), (req, res) => {
  return res.json({ 
    message: `Lista de todos os usuários. Acesso concedido: ${req.user.role}`,
    data: [{ nome: 'Nalanda', role: 'admin' }, { nome: 'Professor', role: 'moderador' }, { nome: 'João', role: 'usuario' }] 
  });
});

// Rota 3: Acessível por 'admin' ou 'moderador' (POST /api/dados)
router.post('/dados', authenticateJWT, authorizeRoles('admin', 'moderador'), (req, res) => {
  return res.json({ 
    ok: true, 
    message: `Dados criados com sucesso. Permissão: ${req.user.role}`
  });
});

export default router;