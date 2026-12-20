# HealthMate 项目结构

本文件记录目标目录及职责，参考 CookHero 项目的 [PROJECT_STRUCTURE.md](https://github.com/Decade-qiu/CookHero/blob/main/docs/PROJECT_STRUCTURE.md) 与 README，沿用其技术分层和通用文件命名。业务模型、提示词、知识语料和工具行为由 HealthMate 的 [PRD](PRD.md) 决定。

当前为目标结构设计，实际目录按 [开发任务](TASKS.md) 逐步创建。标注「后续」或「预留」的文件随对应业务或研发支持需求建设。

## 一、项目根目录

```text
HealthMate/
├── app/                    # Python/FastAPI 后端
├── frontend/               # React 正式前端
├── scripts/                # 健康数据加载、索引、同步
├── tests/                  # 后端与 API 测试
├── data/                   # 健康知识资料与调试数据
├── deployments/            # Docker Compose、初始化与持久化
├── docs/                   # PRD、TRD、任务、项目结构、图片
├── demo/                   # 已有静态页面参考
├── old-docs/               # 历史文档
├── config.yml              # 非敏感主配置
├── .env.example            # 环境变量模板
├── requirements.txt        # Python 依赖
├── README.md
├── AGENTS.md
└── .gitignore
```

## 二、后端应用（app/）

### 2.1 API 层

```text
app/api/
└── v1/
    └── endpoints/
        ├── health.py        # 应用存活与数据库就绪检查（M1）
        ├── auth.py          # 注册、登录、JWT 刷新、退出
        ├── conversation.py  # 通用对话接口及兼容入口
        ├── agent.py         # SSE Agent 会话、工具、子代理和 MCP
        ├── diet.py          # 饮食记录，后续接入计划及分析
        ├── evaluation.py    # RAG 研发评估接口（预留独立页面）
        ├── llm_stats.py     # 模型调用统计接口（预留独立页面）
        ├── personal_docs.py # 私有知识资料扩展（预留）
        └── user.py          # 用户信息、最小画像、长期指令、授权
```

接口使用 FastAPI 与 Pydantic，鉴权、校验后调用服务层。健康助手只有一个 Agent 会话业务入口，通用 conversation 模块复用其上下文和编排逻辑。

### 2.2 配置模块

```text
app/config/
├── __init__.py
├── config_loader.py
├── config.py
├── database_config.py
├── evaluation_config.py
├── llm_config.py
├── mcp_config.py
├── rag_config.py
├── vision_config.py
└── web_search_config.py
```

统一管理全局 Settings、PostgreSQL/Redis/Milvus、LLM fast/normal/vision、RAG、MCP、Tavily、图片生成及 imgbb 配置。API 密钥与数据库凭据从环境变量加载。

### 2.3 对话与上下文管理

```text
app/conversation/
├── __init__.py
├── types.py
├── prompts.py
├── intent.py
├── query_rewriter.py
└── llm_orchestrator.py

app/context/
├── __init__.py
├── manager.py
└── compress.py
```

保留参考项目的意图识别、查询改写、提示词、调用编排与上下文压缩结构。HealthMate 的独立核心问答通过 AgentService 完成。

### 2.4 数据库与模型提供商

```text
app/database/
├── __init__.py
├── models.py
├── session.py
├── clients.py              # Redis、Milvus 基础连接工厂（M1）
├── health.py               # PostgreSQL、Redis、Milvus 健康探测（M1）
├── conversation_repository.py
├── document_repository.py
├── evaluation_repository.py
└── llm_usage_repository.py

app/llm/
├── __init__.py
├── provider.py
├── context.py
└── callbacks.py
```

SQLAlchemy 异步 ORM、PostgreSQL 会话及事务由数据库层维护。LLMProvider、LLMInvoker、调用上下文和回调负责模型配置、调用及研发追踪；Agent 会话和饮食记录的领域模型继续位于各模块自身 database 目录。

### 2.5 RAG 模块

```text
app/rag/
├── cache/
│   ├── __init__.py
│   ├── base.py
│   ├── backends.py
│   └── cache_manager.py
├── embeddings/
│   ├── __init__.py
│   └── embedding_factory.py
├── pipeline/
│   ├── __init__.py
│   ├── retrieval.py
│   ├── generation.py
│   ├── metadata_filter.py
│   └── document_processor.py
├── rerankers/
│   ├── __init__.py
│   ├── base.py
│   └── siliconflow_reranker.py
└── vector_stores/
    ├── __init__.py
    └── vector_store_factory.py
```

- **Cache**：Redis 精确缓存与 Milvus 语义缓存，按资料版本和访问范围失效。
- **Embeddings**：统一嵌入模型工厂。
- **Pipeline**：健康资料分块、向量/BM25 混合检索、健康资料元数据过滤和生成。
- **Rerankers**：重排序接口及 SiliconFlow 适配实现，具体模型可配置。
- **Vector stores**：Milvus 集合及向量索引管理；索引资料来自 HealthMate 健康知识库。

### 2.6 业务服务与工具

```text
app/services/
├── __init__.py
├── auth_service.py
├── conversation_service.py
├── evaluation_service.py
├── mcp_service.py
├── subagent_service.py
├── rag_service.py
├── personal_document_service.py  # 预留私有资料上传扩展
└── user_service.py

app/tools/
├── __init__.py
└── web_search.py

app/utils/
├── structured_json.py
└── image_storage.py
```

服务层负责认证、RAG、长记忆/画像、子代理、MCP 配置与事务。Tavily 搜索和 imgbb 图片存储通过独立工具和适配器封装；外发授权在服务端校验。

### 2.7 Agent 核心模块

```text
app/agent/
├── __init__.py
├── types.py               # AgentChunk、ToolResult、AgentContext 等
├── context.py             # 上下文构建及压缩
├── service.py             # AgentService
├── agents/
│   ├── __init__.py
│   ├── base.py            # BaseAgent、ReAct 循环
│   └── default.py         # 默认 HealthMate Agent
├── registry/
│   ├── __init__.py
│   └── hub.py             # AgentHub
├── subagents/
│   ├── __init__.py
│   ├── base.py            # BaseSubagent
│   ├── registry.py        # SubagentRegistry
│   ├── tool.py            # 子代理包装为 Tool
│   └── builtin/
│       ├── __init__.py
│       ├── generic.py
│       └── diet_planner.py # 饮食方向专家；计划保存工具随 R06
├── tools/
│   ├── __init__.py
│   ├── base.py            # BaseTool、MCPTool、ToolExecutor
│   ├── common/
│   │   ├── __init__.py
│   │   ├── calculator.py
│   │   ├── datetime.py
│   │   ├── websearch.py
│   │   ├── knowledge_base_search.py
│   │   └── image_generator.py
│   ├── providers/
│   │   ├── __init__.py
│   │   ├── local.py
│   │   ├── mcp.py
│   │   └── subagent.py
│   └── mcp/
│       ├── __init__.py
│       ├── client.py
│       └── setup.py
└── database/
    ├── __init__.py
    ├── models.py          # AgentSession、AgentMessage、子代理等
    └── repository.py
```

AgentHub 注册 Agent、Tool 和 Provider；LocalToolProvider、MCPToolProvider、SubagentToolProvider 分别提供内置、远程及子代理工具。AgentService 处理会话和 SSE，BaseAgent 使用 ReAct 循环。ToolExecutor 校验当前选中的工具、用户归属、外发授权及业务写入边界。SSE 事件包含 session、text、tool_call、tool_result、trace、done。

### 2.8 视觉模块

```text
app/vision/
├── __init__.py
├── agent.py
└── provider.py
```

视觉模型结合图片与文字理解用户意图。图片上传及生成结果通过 `app/utils/image_storage.py` 保存到 imgbb，持久化引用并遵守外发授权。

### 2.9 饮食业务模块

```text
app/diet/
├── service.py
├── database/
│   ├── models.py
│   └── repository.py
├── prompts/
│   ├── __init__.py
│   └── log_parsing.py
└── tools/
    ├── __init__.py
    ├── diet_log_tool.py
    ├── diet_plan_tool.py       # R06 后续启用
    └── diet_analysis_tool.py   # R05 后续启用
```

R03 由 service.py 提供一套餐次与食物项增查改删服务，API 和 Agent 工具共用。计划与营养工具沿用参考目录位置，按 HealthMate 周计划、目标确认及营养规则设计，后续 R06/R05 的服务完成才启用。完整档案、运动和健康总览模块后续按相同领域分层扩展。

### 2.10 安全及应用入口

```text
app/security/
├── __init__.py
├── prompt_guard.py
├── sanitizer.py
├── audit.py
├── dependencies.py
├── middleware/
│   ├── __init__.py
│   └── rate_limiter.py
└── guardrails/
    ├── __init__.py
    ├── guard.py
    └── config/
        ├── config.yml
        ├── prompts.yml
        └── rails/

app/main.py
app/__main__.py             # 本机开发启动入口（M1）
```

入口管理 FastAPI 应用、路由、中间件、异常处理和生命周期。安全模块保持 CookHero 的 JWT、输入校验、提示词风险检测、NeMo Guardrails、Redis 限流、脱敏和审计分层。工具调用执行时另核对选择及业务权限。

## 三、正式前端（frontend/）

```text
frontend/
├── src/
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   ├── MarkdownRenderer.tsx
│   │   │   └── ThinkingBlock.tsx
│   │   ├── agent/
│   │   │   ├── AgentChatInput.tsx
│   │   │   ├── AgentChatWindow.tsx
│   │   │   ├── AgentMessageBubble.tsx
│   │   │   ├── AgentThinkingBlock.tsx
│   │   │   └── ToolSelector.tsx
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   └── UserProfileModal.tsx
│   │   ├── common/
│   │   │   ├── Modal.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── CopyButton.tsx
│   │   └── KnowledgePanel.tsx
│   ├── pages/
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── diet/
│   │   │   └── DietManagement.tsx
│   │   ├── Evaluation.tsx          # 研发扩展页面预留
│   │   └── LLMStats.tsx            # 研发扩展页面预留
│   ├── services/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── auth.ts
│   │   │   ├── conversation.ts
│   │   │   ├── agent.ts
│   │   │   ├── diet.ts
│   │   │   ├── evaluation.ts
│   │   │   ├── llmStats.ts
│   │   │   ├── knowledge.ts
│   │   │   └── user.ts
│   │   └── index.ts
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   ├── ConversationContext.tsx
│   │   └── AgentContext.tsx
│   ├── hooks/
│   │   └── useAuth.tsx
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
│   ├── favicon.ico
│   └── logo.svg
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.ts
```

前端沿用 React 19、TypeScript、Vite、TailwindCSS、React Router、Axios。第一期主要路由为 `/agent`、`/agent/:id`、`/diet`、`/login`、`/register`；个人中心包含长期偏好、最小画像、Subagent 管理及 MCP 配置。ToolSelector 展示动态工具和 Agents 面板，AgentThinkingBlock 展示调用状态与分层轨迹摘要。参考项目通用 chat 组件用于复用显示，独立双模式对话和评估/统计页面未列为一期业务要求。

## 四、工具脚本与测试

```text
scripts/
├── health_knowledge_loader.py    # 健康资料加载，替代 HowToCook 数据脚本
├── run_ingestion.py
├── sync_data.py
└── list_categories.py

tests/
├── __init__.py
├── test_rag.py
├── test_agent.py
├── test_user_personalization.py
├── test_vision.py
├── test_guardrails.py
├── test_diet.py
├── test_mcp.py
└── test_sse.py
```

脚本负责数据预处理、向量索引和数据库初始化。测试分别覆盖实际知识检索、Agent、画像、视觉、Guardrails、共享饮食记录、MCP 和 SSE。

## 五、数据与部署

```text
data/
├── health_knowledge/      # HealthMate 自选健康知识资料与出处
└── debug/                 # 调试数据（不提交私人信息）
    ├── child_chunks.jsonl
    └── parent_documents.jsonl

deployments/
├── docker-compose.yml
├── init-scripts/
│   └── init.sql
└── volumes/
    ├── postgres/
    ├── redis/
    ├── milvus/
    ├── minio/
    └── etcd/
```

基础设施由 Docker Compose 统一启动。资料与业务数据分别管理，持久化卷不能包含在 Git 提交中。健康知识库采用 HealthMate 选定的授权资料及来源。

## 六、文档与配置

```text
docs/
├── PRD.md
├── TRD.md
├── TASKS.md
├── PROJECT_STRUCTURE.md
└── assets/
    ├── healthmate-phase1-flow.png
    ├── healthmate-phase1-flow.svg
    ├── healthmate-phase1-architecture.png
    └── healthmate-phase1-architecture.svg
```

- `config.yml` 管理 LLM、数据库、RAG、Embedding、重排序、缓存、视觉、MCP、Tavily、图片生成/存储与安全配置。
- `.env.example` 提供公开的变量名和占位值；实际 `.env` 存储 API Key、数据库密码及 JWT 密钥，加入 Git 忽略规则。
- `requirements.txt` 和 `frontend/package.json` 根据参考技术栈选择兼容的依赖版本，M1 验证后提交锁定版本与本机运行命令。

CookHero 通用 Agent/RAG/前后端结构予以保留，饮食、计划、营养、知识资料及健康画像的领域实现以 HealthMate 自身需求为准。
