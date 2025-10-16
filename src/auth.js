// src/auth.js
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET;
const ACCESS_TOKEN_EXPIRES = parseInt(process.env.ACCESS_TOKEN_EXPIRES || '900');
const REFRESH_TOKEN_EXPIRES = parseInt(process.env.REFRESH_TOKEN_EXPIRES || '604800'); 

function generateAccessToken(user) {
  const payload = { sub: user.id, name: user.name, role: user.role };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES });
}

function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function accessTokenExpiresInSeconds() { return ACCESS_TOKEN_EXPIRES; }

function refreshTokenExpiryDate() {
  const d = new Date();
  d.setSeconds(d.getSeconds() + REFRESH_TOKEN_EXPIRES);
  return d;
}

export {
  generateAccessToken,
  verifyAccessToken,
  accessTokenExpiresInSeconds,
  refreshTokenExpiryDate
};