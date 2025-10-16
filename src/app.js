// src/app.js
import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser'; 
import { errorHandler } from './middleware.js'; 
import authRoutes from './routes/auth.routes.js';
import apiRoutes from './routes/api.routes.js';

const app = express();
const port = process.env.PORT || 3000;

//Middlewares globais
app.use(express.json());
app.use(cookieParser());

//Rotas principais
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);

// 404 - rota não encontrada 
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

//Middleware de tratamento global de erros 
app.use(errorHandler);

//Inicialização do servidor
app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`);
  console.log('Testar com os usuários: nalanda/123 (admin), professor/123 (moderador), joao/123 (usuario)');
});

export default app;
