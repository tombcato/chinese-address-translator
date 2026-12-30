<div align="center">
  <img src="frontend/public/logo.png" width="80" alt="Logo" style="border-radius:20%"/>
  <h1>Address Translator / 中文地址翻译器</h1>
  <p>
    <strong>中国地址翻译开源方案，基于 LLM 大语言模型与高德地图，适用于跨境电商物流、签证申请、海淘填表等场景。</strong>
  </p>

  <p>
    <img alt="Frontend" src="https://img.shields.io/badge/Frontend-React%2018%20%7C%20Vite-blue?style=flat-square&logo=react">
    <img alt="Backend" src="https://img.shields.io/badge/Backend-FastAPI%20%7C%20Python3-green?style=flat-square&logo=fastapi">
    <img alt="Map" src="https://img.shields.io/badge/Map-AMap%20API%202.0-orange?style=flat-square">
    <img alt="LLM" src="https://img.shields.io/badge/AI-OpenAI%20Compatible-black?style=flat-square&logo=openai">
    <img alt="License" src="https://img.shields.io/badge/License-MIT-success?style=flat-square">
  </p>
</div>

---

<p align="center">
  <a href="https://tombcato.github.io/chinese-address-translator" target="_blank"><strong>🔗 立即体验在线版本 (Live Demo) 🔗</strong></a>
  <br>
  前端Demo基于Github Pages免费托管
  <br>
  后端Demo基于个人服务器Docker部署
</p>

<div align="center">
  <img src="demo.png" alt="Address Translator Demo" width="800" style="border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);"/>
</div>

## 简介 (Introduction)

通过 **AI 智能分词与纠错补全** + **高德地图真实地理校验** 的双轨机制，能将中文地址段，完美翻译成原生欧美使用习惯（由小到大递进）的标准英文格式，并支持拆解为 `Address Line 1`、`Address Line 2`、`City`、`State` 等单独字段。

## ✨ 核心特性 (Features)
- **前后端分离：** 后端在backend文件夹，前端在frontend文件夹
- **AI 解析翻译：** Prompt精心调教多个版本，遵循美式/国际物流规范
- **高德地图联动：** 自动定位，自动补充邮政编码，并实时锚点验证。
- **开发者测试器：** 内置中国地址随机生成引擎，无限生成合规的国内地址测试。
- **现代 UI 体验：** 极简毛玻璃，适配桌面/移动端的响应式设计以及深亮色主题无缝切换。
- **隐私缓存机制：** 翻译结果本地历史记录；服务端可配置去重缓存节约Token 消耗。

## 🛠️ 技术栈 (Tech Stack)

### 前端应用层 (Frontend)
* **Core:** React 18, TypeScript, Vite
* **UI/UX:** Vanilla CSS (Glassmorphism, CSS Variables, Theme Toggle)
* **Map:** AMap JS API 2.0 (高德地图)


### 服务端层 (Backend)
* **Framework:** FastAPI, Python 3.10+
* **Core Logic:** Jionlp 中文地址实体抽取 (NER)
* **AI Engine:** 兼容 OpenAI 格式的任意大语言模型接口
* **Data & Cache:** AMap Geocoding API, JSON Local File Cache

---

## 🚀 快速开始 (Quick Start)

### 1. 配置环境变量

进入 `backend` 目录，配置后端环境文件：
```bash
cd backend
cp .env.example .env
```
编辑 `.env` 文件，填入模型配置（默认使用 B站 Index-Translate 免费翻译 API）：
```env
# 主模型：Index-Translate 免费接口，无需真实 Key，任意非空字符串即可
OPENAI_API_KEY=index
OPENAI_API_BASE=https://index-translate.bilibili.com/v1
OPENAI_MODEL=Index-Translate-35B-A3B

# 备用模型：主模型限流/失败时自动降级（可选，不填则关闭）
# 示例为智谱，也可换成任意 OpenAI 兼容接口
FALLBACK_API_KEY=你的智谱APIKey
FALLBACK_API_BASE=https://open.bigmodel.cn/api/paas/v4
FALLBACK_MODEL=glm-4-flash

# 翻译缓存（默认开启：重复地址直接命中本地缓存，不消耗模型额度）
CACHE_ENABLED=true

AMAP_API_KEY=高德Web服务API密钥
```
后端已内置 429/5xx 指数退避重试（`LLM_MAX_RETRIES`，默认 3 次）与主备模型自动降级。

进入 `frontend` 目录，同样配置前端所需的环境变量：
```bash
cd ../frontend
cp .env.example .env
```
编辑 `frontend/.env` 文件，填入你的 **高德Web端(JS API)** 密钥和安全密钥：
```env
VITE_AMAP_JS_KEY=你的高德JS_API密钥
VITE_AMAP_SECURITY_CODE=你的高德安全密钥(若有)
```

### 2. 传统本地运行方案 (Local Development)

#### 启动服务端
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### 启动前端
重新开启一个终端窗口：
```bash
cd frontend
npm install
npm run dev
```
然后打开浏览器访问：`http://localhost:5173`。

### 3. 一键 Docker 部署方案 (Docker Compose)

根目录下配备了 `docker-compose.yml` 与自带 HTTPS 签发的网关 `Caddyfile`。支持灵活的部署组合。

#### 准备工作
1. 申请一个域名并解析一个或两个相关子域名（如 `api.youdomain.com`）至您的服务器 IP（A记录）。
2. 在 `backend/` 创建并填写好 `.env` 配置密钥。
3. 编辑根目录的 `Caddyfile` 顶部大括号前的内容，填好您设定的**真实子域名**。

#### 部署模式 A：只部署后端
如果你已经将静态前端部署在了 **Github Pages** 等免费平台上，仅需要在服务器部署后端逻辑，直接无参数运行：
```bash
docker compose up -d --build
```
这将会启动 `backend` 与 `caddy`，仅消耗极少的后端内存资源完成架构搭建。

#### 部署模式 B：部署前后端聚合模式 (Fullstack)
```bash
# 别忘了去前端文件夹 frontend/.env 配置好你的后端 API_BASE 网址
docker compose --profile fullstack up -d --build
```

---

## 📂 项目结构 (Directory Structure)

```text
address-translator/
├── backend/                  # FastAPI 异步后台处理引擎
│   ├── app/
│   │   ├── main.py           # 启动入口与CORS设置
│   │   ├── routers/          # API 路由 (Translate / Geo)
│   │   ├── services/         # 核心业务逻辑 (LLM, AMap, Cache)
│   │   └── prompts/          # 大模型规则校验 Prompt 字典
│   └── requirements.txt
├── frontend/                 # React 强交互视觉层
│   ├── src/
│   │   ├── components/       # AddressInput, InfoModal, ResultPanel 等分离式组件库
│   │   ├── lib/              # 工具函数与 HTTP Axios 封装
│   │   ├── assets/           # Lottie 动画及静态资源
│   │   └── utils/            # 纯前端地址随机生成器逻辑
│   ├── index.html            # 含有完整搜索引擎优化 SEO 标签的入口文件
│   └── package.json
├── docker-compose.yml        # 集装箱编排配置
├── Caddyfile                 # Caddy 自动 HTTPS 反代服务器配置
└── README.md
```

## 后端 API 蓝图 (API Reference)

| 路由及请求方法 | 数据格式 | 说明及用途 |
| :--- | :--- | :--- |
| `POST /api/translate` | JSON Body: `{"address": "中文...", "useAbbreviation": false}` | 核心翻译接口。并行请求 AMap 获取经纬度/邮编与 LLM 提取双语结构 |
| `POST /api/geocode` | JSON Body: `{"address": "中文..."}` | 前向地理编码。根据文字地址请求高德获取详细的 Adcode 和经纬度 |
| `POST /api/reverse-geocode` | JSON Body: `{"lng": 116.x, "lat": 39.x}` | 逆地理编码。根据经纬度（H5 Geolocation Api）反查当前物理中文位置 |


## 贡献指北 (Contributing)

欢迎提交 Issue 和 Pull Request！本工具由热爱打磨产品体验的独立开发者和 AI 模型协作共同创作。

## 鸣谢 (Acknowledgements)

感谢以下优秀的开源项目与平台服务
- [china-zipcode-data](https://github.com/tombcato/china-zipcode-data) - 中国省市区县的 行政编码 和 邮政编码 对应数据
- [Jionlp](https://github.com/dongrixinyu/JioNLP) - 中文 NLP 预处理与地址实体解析依赖库
- [chinese-address-generator](https://github.com/moonshot-ai/chinese-address-generator) - 为本工具开发者模式提供全国地址用例库
- [高德开放平台 AMap API](https://lbs.amap.com/) - 地理空间锚点、地理编码、逆地理编码与渲染引擎
- [LottieFiles / lottie-react](https://lottiefiles.com/) - 流畅如丝令人愉悦的界面微动效

## 开源协议 (License)

本项目基于 [MIT License](LICENSE) 许可协议开源。

允许任意形式的商用、修改与分发，但请保留原作者签名与此版权声明。
