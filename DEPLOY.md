# 免费部署指南（Render）

这个应用是「Node 后端 + React 前端」一体，可以用 **Render** 免费部署，获得一个免费域名（`https://你的应用.onrender.com`）。

> 说明：部署需要你的 GitHub 账号 + Render 账号，这一步需要你本人操作（我无法替你注册授权）。但代码和配置我已经全部准备好了，你只需要 5 分钟按下面步骤走一遍。

---

## 方式一：Render 一键部署（推荐）

### 第 1 步：把代码推到 GitHub

```bash
cd /Users/xiaoen/提醒人生
git init
git add .
git commit -m "AI Life OS"
# 在 GitHub 新建一个仓库后：
git remote add origin https://github.com/你的用户名/ai-life-os.git
git push -u origin main
```

> 注意：`backend/.env` 里有一行真实密钥，我已在 `.gitignore` 里忽略了它，不会被提交。但如果之前 `git add .` 把它加进去了，先执行 `git rm --cached backend/.env` 再提交。

### 第 2 步：Render 创建服务

1. 打开 https://render.com，用 GitHub 登录
2. 点 **New → Blueprint**
3. 选择你的 `ai-life-os` 仓库
4. Render 会自动读取 `render.yaml`，生成服务
5. 点 **Apply**

### 第 3 步：填密钥

1. 进入刚创建的服务 → **Environment**
2. 找到 `ARK_API_KEY`，填上你的密钥（火山引擎 Ark 的 API Key）
3. 保存，Render 会自动重启

### 第 4 步：访问

等部署完成后（约 3-5 分钟），打开 `https://你的应用.onrender.com` 即可。

---

## 方式二：手动创建（不用 render.yaml）

如果不想用 Blueprint，也可以手动：

1. Render → **New → Web Service**，连接你的仓库
2. 配置：
   - **Build Command**：`npm install --prefix backend && npm install --prefix frontend && npm --prefix frontend run build`
   - **Start Command**：`node backend/src/index.js`
   - **Environment**：加 `ARK_API_KEY`、`ARK_MODEL=doubao-seed-2-0-mini-260428`、`ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3`
3. 创建

---

## 其它免费平台（备选）

| 平台 | 说明 |
|------|------|
| **Railway** | 有一次性试用金，支持持久卷（数据不丢） |
| **Fly.io** | 免费额度，支持持久卷 |
| **Vercel/Netlify** | 只支持纯静态，不适合这个带后端的应用（需改造） |

---

## 一个重要提醒：数据持久化

- Render **免费实例**的磁盘是临时的，**部署/重启后数据会丢失**（而且 15 分钟无访问会休眠，首次打开要等几十秒冷启动）。
- 这只是「先测试功能」够用。如果测试 OK 想长期用，建议：
  1. 升级 Render 的付费磁盘（约 $0.25/GB/月），把数据持久化；
  2. 或改用 Railway 的持久卷；
  3. 或把后端存储从本地 JSON 改成 SQLite/Postgres（我可以帮你改）。

---

## 如果不想用云平台（本地局域网测试）

也可以直接在你电脑上跑，手机同一 WiFi 访问：

```bash
cd /Users/xiaoen/提醒人生
npm run build
PORT=4000 node backend/src/index.js
# 手机浏览器访问 http://你电脑的局域网IP:4000
```
