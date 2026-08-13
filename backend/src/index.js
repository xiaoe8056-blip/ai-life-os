// index.js — 本地开发/生产入口（Vercel 部署用 api/index.js）
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';
import { llmStatus } from './llm.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

// 生产环境：托管前端构建产物
const dist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(dist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log('────────────────────────────────────────');
  console.log('  AI Life OS 后端已启动');
  console.log(`  地址: http://localhost:${PORT}`);
  console.log(`  API:  http://localhost:${PORT}/api`);
  const s = llmStatus();
  console.log(`  大模型: ${s.configured ? '已配置 (' + s.model + ')' : '未配置（将使用降级逻辑）'}`);
  console.log('────────────────────────────────────────');
});
