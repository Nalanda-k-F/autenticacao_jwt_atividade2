// src/store.js
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const users = new Map();
const refreshTokens = new Map();

async function seedUsers() {
  if (users.size > 0) return;
  const pass = await bcrypt.hash('123', 10); // Senha padrão para todos: "123"

  //Usuários (Requisitos de Role)
  users.set('1', { id: '1', username: 'nalanda', passwordHash: pass, name: 'Nalanda', role: 'admin' }); 
  users.set('2', { id: '2', username: 'professor', passwordHash: pass, name: 'Professor', role: 'moderador' }); 
  users.set('3', { id: '3', username: 'joao', passwordHash: pass, name: 'João', role: 'usuario' }); 
}

function createRefreshTokenForUser(userId, expiresAt) {
  const token = uuidv4() + '.' + uuidv4(); 
  const obj = { token, userId, expiresAt: expiresAt.getTime(), revoked: false };
  refreshTokens.set(token, obj);
  return obj;
}

function findRefreshToken(token) { return refreshTokens.get(token); }
function deleteRefreshToken(token) { refreshTokens.delete(token); }

export {
  users,
  seedUsers,
  findRefreshToken,
  deleteRefreshToken,
  createRefreshTokenForUser
};