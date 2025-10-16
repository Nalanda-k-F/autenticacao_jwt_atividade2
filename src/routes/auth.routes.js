// src/routes/auth.routes.js
import express from 'express';
import bcrypt from 'bcryptjs';
import { users, seedUsers, findRefreshToken, createRefreshTokenForUser, deleteRefreshToken } from '../store.js';
import { generateAccessToken, refreshTokenExpiryDate, accessTokenExpiresInSeconds } from '../auth.js';
import 'dotenv/config';

const router = express.Router();
const COOKIE_SECURE = (process.env.COOKIE_SECURE === 'true');

// ROTA DE LOGIN (POST /auth/login)
router.post('/login', async (req, res) => {
  await seedUsers();
  const { username, password } = req.body;
  
  const user = Array.from(users.values()).find(u => u.username === username);
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  // Geração de Tokens
  const accessToken = generateAccessToken(user);
  const refreshObj = createRefreshTokenForUser(user.id, refreshTokenExpiryDate());

  // Configura cookie (boa prática)
  res.cookie('refreshToken', refreshObj.token, { httpOnly: true, secure: COOKIE_SECURE, sameSite: 'lax', expires: new Date(refreshObj.expiresAt) });

  // Retorno
  return res.json({
    accessToken,
    accessTokenExpiresIn: accessTokenExpiresInSeconds(),
    refreshToken: refreshObj.token,
    refreshTokenExpiresAt: refreshObj.expiresAt
  });
});

// ROTA DE RENOVAÇÃO (POST /auth/refresh)
router.post('/refresh', async (req, res) => {
  await seedUsers();
  const provided = req.body?.refreshToken || req.cookies?.refreshToken;
  if (!provided) return res.status(400).json({ error: 'Refresh token necessário' });

  const stored = findRefreshToken(provided);
  if (!stored || stored.revoked || Date.now() > stored.expiresAt) {
    if (stored) deleteRefreshToken(provided);
    return res.status(401).json({ error: 'Refresh token inválido, expirado ou revogado' });
  }

  // Revogação Rotativa e Geração de novos tokens
  deleteRefreshToken(provided); 
  const user = users.get(stored.userId);
  if (!user) return res.status(401).json({ error: 'Usuário associado não encontrado' });

  const newAccess = generateAccessToken(user);
  const newRefresh = createRefreshTokenForUser(user.id, refreshTokenExpiryDate());

  res.cookie('refreshToken', newRefresh.token, { httpOnly: true, secure: COOKIE_SECURE, sameSite: 'lax', expires: new Date(newRefresh.expiresAt) });

  return res.json({
    accessToken: newAccess,
    accessTokenExpiresIn: accessTokenExpiresInSeconds(),
    refreshToken: newRefresh.token,
    refreshTokenExpiresAt: newRefresh.expiresAt
  });
});

// ROTA DE LOGOUT (POST /auth/logout)
router.post('/logout', (req, res) => {
  const provided = req.body?.refreshToken || req.cookies?.refreshToken;
  if (provided) deleteRefreshToken(provided); 
  res.clearCookie('refreshToken');
  return res.json({ ok: true, message: 'Sessão encerrada.' });
});

export default router;