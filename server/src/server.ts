// apps/api/src/server.ts

import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { nanoid } from 'nanoid';

const app = express();
const prisma = new PrismaClient();

// Middlewares
app.use(cors());
app.use(express.json());

// ============================================
// CRUD: Criar Link
// ============================================

app.post('/server/links', async (req, res) => {
  try {
    const { url, title, customCode } = req.body;
    
    // Validação
    if (!url) {
      return res.status(400).json({ error: 'URL é obrigatória' });
    }
    
    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: 'URL inválida' });
    }
    
    // Gerar código (customizado ou aleatório)
    const shortCode = customCode || nanoid(7);
    
    // Verificar se código já existe
    const exists = await prisma.link.findUnique({
      where: { shortCode }
    });
    
    if (exists) {
      return res.status(409).json({ 
        error: 'Código já está em uso' 
      });
    }
    
    // Criar link
    const link = await prisma.link.create({
      data: {
        shortCode,
        longUrl: url,
        title: title || null,
      }
    });
    
    res.status(201).json({
      id: link.id,
      shortCode: link.shortCode,
      shortUrl: `http://localhost:3000/${link.shortCode}`,
      longUrl: link.longUrl,
      title: link.title,
      clicks: link.clicks,
      createdAt: link.createdAt,
    });
    
  } catch (error) {
    console.error('Erro ao criar link:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ============================================
// CRUD: Listar Links (com paginação)
// ============================================

app.get('/server/links', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    
    const [links, total] = await Promise.all([
      prisma.link.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          shortCode: true,
          longUrl: true,
          title: true,
          clicks: true,
          createdAt: true,
        }
      }),
      prisma.link.count()
    ]);
    
    res.json({
      links,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    });
    
  } catch (error) {
    console.error('Erro ao listar links:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ============================================
// CRUD: Buscar Link por ID
// ============================================

app.get('/server/links/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const link = await prisma.link.findUnique({
      where: { id },
      include: {
        accesses: {
          orderBy: { accessedAt: 'desc' },
          take: 50, // Últimos 50 acessos
        }
      }
    });
    
    if (!link) {
      return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    res.json(link);
    
  } catch (error) {
    console.error('Erro ao buscar link:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ============================================
// CRUD: Remover Link
// ============================================

app.delete('/server/links/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const link = await prisma.link.findUnique({
      where: { id }
    });
    
    if (!link) {
      return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    await prisma.link.delete({
      where: { id }
    });
    
    res.status(204).send();
    
  } catch (error) {
    console.error('Erro ao remover link:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ============================================
// RELATÓRIO: Estatísticas de um Link
// ============================================

// ============================================
// RELATÓRIO: Estatísticas de um Link
// ============================================

app.get('/server/links/:id/stats', async (req, res) => {
  try {
    const { id } = req.params;
    
    const link = await prisma.link.findUnique({
      where: { id },
      include: {
        accesses: {
          orderBy: { accessedAt: 'desc' }
        }
      }
    });
    
    if (!link) {
      return res.status(404).json({ error: 'Link não encontrado' });
    }
    
    // ✅ Agrupar acessos por dia
    const accessesByDay: Record<string, number> = {};
    
    for (const access of link.accesses) {
      const day = access.accessedAt.toISOString().split('T')[0];
      accessesByDay[day] = (accessesByDay[day] || 0) + 1;
    }
    
    // ✅ Mapear acessos recentes
    const recentAccesses = link.accesses.slice(0, 10).map((access: { ipAddress: any; userAgent: any; accessedAt: any; }) => ({
      ipAddress: access.ipAddress,
      userAgent: access.userAgent,
      accessedAt: access.accessedAt,
    }));
    
    res.json({
      link: {
        id: link.id,
        shortCode: link.shortCode,
        longUrl: link.longUrl,
        title: link.title,
      },
      totalClicks: link.clicks,
      accessesByDay,
      recentAccesses
    });
    
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ============================================
// REDIRECIONAMENTO
// ============================================

app.get('/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    
    const link = await prisma.link.findUnique({
      where: { shortCode }
    });
    
    if (!link) {
      return res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>404 - Link não encontrado</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              margin: 0;
              background: #f5f5f5;
            }
            .container {
              text-align: center;
              padding: 40px;
              background: white;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            h1 { color: #e74c3c; }
            a { color: #3498db; text-decoration: none; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>404</h1>
            <p>Link não encontrado</p>
            <a href="http://localhost:5173">← Voltar para o início</a>
          </div>
        </body>
        </html>
      `);
    }
    
    // Registrar acesso (async, não bloqueia redirect)
    prisma.access.create({
      data: {
        linkId: link.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        referer: req.get('referer'),
      }
    })
    .then(async () => {
      // Incrementar contador
      await prisma.link.update({
        where: { id: link.id },
        data: { clicks: { increment: 1 } }
      });
    })
    .catch(console.error);
    
    // Redirecionar imediatamente
    res.redirect(302, link.longUrl);
    
  } catch (error) {
    console.error('Erro no redirecionamento:', error);
    res.status(500).send('Erro interno do servidor');
  }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/server/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// INICIAR SERVIDOR
// ============================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
  ✅ API rodando em http://localhost:${PORT}
  
  📚 Endpoints:
  POST   /server/links          - Criar link
  GET    /server/links          - Listar links
  GET    /server/links/:id      - Buscar link
  DELETE /server/links/:id      - Remover link
  GET    /server/links/:id/stats - Estatísticas
  GET    /:shortCode         - Redirecionar
  `);
});