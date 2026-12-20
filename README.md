# HealthMate 智能健康管理平台

HealthMate 面向有减脂、增肌或保持体重目标的用户，提供电脑浏览器上的日常健康问答与记录服务。记录完全自愿，空白日期可以留空。

## 第一期核心功能

### 1. 健康助手（R02）

- **ReAct 模式**：实现推理 + 行动循环，支持自主决策和工具调用
- **多模态支持**：支持上传图片，图片自动上传到 imgbb 持久化存储
- **用户画像集成**：自动读取用户画像和长期指令，提供个性化饮食管理服务
- **Subagent 子代理**：内置/自定义专家可作为工具被调用，独立 system prompt 与工具集
- **Subagent 管理**：个人中心创建/启用/禁用，工具选择器支持 Agents 面板
- **内置工具**：
  - 饮食工具：计划管理、饮食记录、营养分析
  - 知识库检索：调用内置 RAG 检索并返回可引用来源
  - Web 搜索：集成 Tavily 搜索引擎，联网查询实时信息
  - AI 图片生成：基于 DALL-E 3 等模型生成图片，自动上传到 imgbb 持久化
  - 计算器：数学计算
  - 日期时间：获取当前时间、时区转换
- **MCP 协议支持**：支持用户自定义 MCP 服务器并配置鉴权头
- **可扩展架构**：通过 AgentHub 统一管理 Agent、Tool 和 Provider
- **上下文压缩**：自动压缩长对话历史，减少 Token 消耗
- **实时反馈**：SSE 事件流，实时展示工具调用过程和结果
- **执行追踪**：主 Agent 与 Subagent 轨迹分层展示，支持调试分析
- **工具选择**：前端可动态选择工具与子代理

- **独立多轮问答**：真实云模型、会话新建/切换、历史续问、长期偏好增查改删及实际引用展示。

一期同时实现 R03 饮食记录。画像使用 R02 所需最小用户设置，完整档案、计划管理与营养分析分别随 R01、R06、R05 交付后接入或启用。

### 2. 饮食记录（R03）

- **双入口管理**：聊天和饮食页面均支持新增、查看、更正、删除餐次。
- **多食物餐次**：一条餐次包含日期、餐次类型及多项食物，各食物独立记录份量与单位。
- **自然语言记录**：解析用户描述，信息不清时主动追问或展示候选。
- **数据一致性**：两个入口共享业务服务与持久化数据，刷新及重新登录后仍可回查。
- **自愿记录**：空白日期可以留空，咨询食谱或饮食建议不会产生餐次。

### 3. 公共基础

- **账号管理**：用户名密码注册、登录与退出，按账号隔离私人数据。
- **外发授权**：按已授权范围调用外部服务，密钥由服务端管理。
- **写入保护**：归属、输入校验、重复提交和并发版本保护，失败时反馈实际结果。

完整业务流程见 [PRD](docs/PRD.md)，系统架构见 [TRD](docs/TRD.md)。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | React 19、TypeScript、Vite、TailwindCSS、React Router、Axios |
| 后端 | Python 3.12+、FastAPI、Pydantic、LangChain、SQLAlchemy |
| Agent 与模型 | ReAct、AgentHub、Subagent、MCP、SSE，OpenAI 兼容模型接入 |
| 检索 | Milvus、BM25、Embedding、Reranker、Redis 缓存 |
| 外部能力 | Tavily、视觉模型、DALL-E 3 等图片生成模型、imgbb |
| 数据与运行 | PostgreSQL、Redis、Milvus、MinIO、etcd、Docker Compose |
| 研发保障 | NeMo Guardrails、RAGAS、模型调用记录与自动化测试 |

技术及目录以 CookHero 参考方案为基线，具体依赖版本和模型配置待验证。目标工程目录见 [PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)。

## 第一期演示

1. 在没有饮食记录的账号中独立进入健康助手，进行多轮问答并核对实际引用、会话及长期记忆。
2. 选择工具与子代理，验证 ReAct、SSE、工具执行轨迹、MCP、图片理解与生成，以及真实知识检索和联网搜索。
3. 在聊天输入“帮我记一下午饭：200 克米饭、两个鸡蛋”，核对一条午餐和两项食物。
4. 在饮食页更正记录，经聊天查询核实，再用聊天删除指定餐次。验证刷新及重新登录后的持久化结果。
5. 切换账号，核对会话、记忆和饮食记录隔离。

后续保留 R01 健康档案与体重、R04 运动记录、R05 营养目标与分析、R06 周计划、R07 完整健康首页。完整范围见 [产品需求](docs/PRD.md)。

## 项目状态

M0 设计评审已通过，M1 本机工程与公共基础正在实施。M1.1 已提供前后端工程、基础设施 Compose 配置和健康检查接口。账号、JWT、外发授权及安全机制随 M1.2 实施。第一期按本机运行、调用真实云端模型 API 验收。

现有 [静态 Demo](demo/) 作为页面参考保留。其虚构数据和示例页面不作为第一期业务交付或验收证明。

## 本机开发环境（M1.1）

### 环境要求

- Python 3.12（已验证 3.12.7）与 Node.js 22（已验证 22.14.0、npm 10.9.2）。
- Docker Desktop（Linux 容器、Compose V2）用于 PostgreSQL、Redis、Milvus、MinIO、etcd。前后端使用本机进程。
- Windows 下建议为 Docker Desktop 的磁盘映像预留足够的 D 盘空间，默认容器数据保存于 `deployments/volumes/`。

### 1. 配置环境变量

在项目根目录运行以下 PowerShell 命令，随后编辑 `.env`，分别设置 `POSTGRES_PASSWORD`、`REDIS_PASSWORD` 和 `MINIO_ROOT_PASSWORD`。MinIO 用户名至少 3 个字符，密码至少 8 个字符。

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

`config.yml` 保存非敏感默认配置，根目录 `.env` 与操作系统环境变量可覆盖同名配置，其中环境变量优先。涉及前后端和 Docker 的端口变更统一在 `.env` 设置。真实凭据和本地数据均已加入 Git 忽略规则。未填写密码时可以独立运行前后端存活检查，Docker Compose 启动要求填好密码。

### 2. 启动 Docker 基础设施（待实际运行验证）

| 服务 | 固定镜像版本 | 本机端口 | 持久化目录 |
| --- | --- | --- | --- |
| PostgreSQL | `16.9-alpine` | 5432 | `volumes/postgres` |
| Redis | `7.4.5-alpine` | 6379 | `volumes/redis` |
| Milvus Standalone | `v2.5.17` | 19530、9091 | `volumes/milvus` |
| MinIO | `RELEASE.2024-05-28T17-19-04Z`（本地源码构建） | Docker 内部 9000 | `volumes/minio` |
| etcd | `v3.5.18` | Docker 内部 2379 | `volumes/etcd` |

Milvus、MinIO 和 etcd 的版本组合参考 [Milvus 官方 Compose 配置](https://github.com/milvus-io/milvus/blob/v2.5.18/deployments/docker/standalone/docker-compose.yml)。PyMilvus 采用与 Milvus 相同的版本。PostgreSQL、Redis、Milvus 只向本机回环地址开放端口。

MinIO 的历史镜像在 Docker Hub 与 Quay 已无法获取，Compose 通过 `deployments/minio/Dockerfile` 从 [官方固定版本源码](https://github.com/minio/minio/tree/f79a4ef4d0dc3e6562cad0d1d1db674bc8c75531) 构建本地镜像，并校验提交号。首次构建需要下载基础镜像、源码及 Go 模块。当前仅核对了源码和基础镜像可用性，Docker 构建及运行仍待验证。

Docker 环境准备完成后，在项目根目录执行以下命令。

```powershell
docker compose --env-file .env -f deployments/docker-compose.yml config --quiet
docker compose --env-file .env -f deployments/docker-compose.yml up -d --build --wait --wait-timeout 180
docker compose --env-file .env -f deployments/docker-compose.yml ps
```

如需停止基础设施但保留数据，可执行以下命令。

```powershell
docker compose --env-file .env -f deployments/docker-compose.yml stop
```

容器重启验证时，在写入测试记录后执行 `docker compose --env-file .env -f deployments/docker-compose.yml restart`，待服务状态恢复 healthy 后重新查询原测试数据。持久化测试与真实服务连接检查安排在 Docker 环境就绪时执行。

### 3. 启动后端

在项目根目录执行以下命令。

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m app
```

- API 文档：<http://127.0.0.1:8000/docs>
- 存活检查：<http://127.0.0.1:8000/api/v1/health>，HTTP 200 表示 FastAPI 正常运行。
- 依赖就绪检查：<http://127.0.0.1:8000/api/v1/health/ready>，实际探测 PostgreSQL、Redis 和 Milvus。全都可用时返回 HTTP 200；任一不可用时返回 HTTP 503，显示各服务状态。

### 4. 启动正式前端

在另一个终端从项目根目录执行以下命令。

```powershell
cd frontend
npm ci
npm run dev
```

正式前端地址为 <http://127.0.0.1:5174/>。页面显示本机开发环境和真实后端连接状态，点击“重新检查”可重新请求后端。Vite 开发及预览服务器通过 `/api` 代理连接 FastAPI。

### 5. 开发自测

```powershell
# 项目根目录
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m pip check

# 正式前端
cd frontend
npm run build
```

启动前后端后可通过 `Invoke-RestMethod http://127.0.0.1:5174/api/v1/health` 检查前端代理与后端连通。Docker 未启动时，存活检查仍返回 HTTP 200，依赖就绪接口会返回真实的不可用状态。

## 文档入口

| 文档 | 用途 |
| --- | --- |
| [产品需求](docs/PRD.md) | 产品范围、业务规则、使用场景及待定口径 |
| [技术设计](docs/TRD.md) | 技术栈、模块职责、数据与接口契约 |
| [项目结构](docs/PROJECT_STRUCTURE.md) | 前后端目标目录结构、Agent、RAG、工具及各层职责 |
| [开发阶段](docs/TASKS.md) | 阶段依赖、交付物、验收标准与进度 |
| [公共开发规范](AGENTS.md) | 协作、实现和验证要求 |
