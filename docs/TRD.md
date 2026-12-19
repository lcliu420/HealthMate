# HealthMate 技术设计（M0 验收通过）

第一期交付完整 R02 健康助手 Agent 技术能力和 R03 饮食记录。技术选型与目录结构以用户指定的 CookHero README 和 PROJECT_STRUCTURE.md 为基线，业务契约以 [HealthMate PRD](PRD.md) 为准。具体版本、运行配置、接口及物理表结构待验证。后续模块的技术设计见对应章节。

## 1. 技术栈

| 层次 | 设计基线 | 用途 |
| --- | --- | --- |
| 前端 | React 19、TypeScript、Vite、TailwindCSS、React Router、Axios | Agent 对话、流式工具反馈、工具及子代理选择、饮食记录页 |
| 后端 | Python 3.12+、FastAPI、Pydantic、LangChain、Uvicorn | RESTful API、SSE、数据验证、LLM 调用与 Agent 编排 |
| Agent | ReAct、AgentHub、Subagent、ToolExecutor、MCP | 自主工具选择、执行循环、上下文管理和扩展工具提供者 |
| LLM / 多模态 | OpenAI 兼容模型接入，fast / normal / vision 配置 | 意图与查询改写、对话、视觉理解 |
| 知识检索 | Milvus、Embedding、BM25、Hybrid Retrieval、Reranker | 健康资料向量与关键词检索、融合重排、来源引用 |
| 缓存 | Redis L1、Milvus L2 | 精确查询与语义查询缓存、失效策略 |
| 外部服务 | Tavily、DALL-E 3 等图像生成模型、imgbb、用户配置 MCP | 公开资料搜索、图片生成和存储、远程工具 |
| 数据层 | PostgreSQL、SQLAlchemy 异步 ORM、Redis | 业务持久化、事务、会话与安全相关状态和缓存 |
| 安全与运行 | JWT、Redis 速率限制、NeMo Guardrails、脱敏日志、Docker Compose | 认证、输入与工具权限控制、本机基础设施 |
| 基础设施 | PostgreSQL、Redis、Milvus、MinIO、etcd | 关系库、缓存、向量库及 Milvus 所需组件 |
| 研发验证与观测 | RAGAS、LLM 调用回调、HTTP / SSE 集成测试 | 检索质量验证、使用与调用记录、可复现验收 |

沿用 CookHero 的配置分层和模块组织。具体依赖版本、Embedding/Reranker/LLM 模型、服务地址和配额在技术评审与本机验证中确定。RAG 评估和模型统计作为研发支持能力，不额外承诺独立运营页面。详见 [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)。

## 2. 模块与关键流程

### 2.1 第一期系统架构

![HealthMate 第一期系统架构图](assets/healthmate-phase1-architecture.png)

[可编辑架构图（SVG）](assets/healthmate-phase1-architecture.svg)

### 2.2 Agent 模块

| 模块 / 类 | 职责 |
| --- | --- |
| `AgentService` | 统一 Agent 会话与聊天业务入口，构建上下文、调用 Agent、持久化消息并推送 SSE |
| `BaseAgent` / DefaultAgent | ReAct 推理与行动循环，使用可用工具及结果组织回答，按配置限制轮次和超时 |
| `AgentHub` | 统一注册 Agent、工具及 Provider，按当前用户和工具选择生成可调用能力集 |
| `BaseTool` / ToolExecutor | 工具参数契约、输入校验、权限、错误反馈，校验业务写入意图 |
| `LocalToolProvider` | 注册内置计算器、日期时间、知识库、Tavily、图片生成及饮食记录工具 |
| `MCPToolProvider` / MCPClient | 按用户配置加载远程 MCP 工具，服务端使用鉴权头 |
| `SubagentRegistry` / SubagentToolProvider | 管理内置及自定义子代理，将可用子代理封装为工具，使用独立 prompt 与授权工具集 |
| `AgentContextBuilder` / AgentContextCompressor | 会话历史、有效记忆、最小用户画像及长期指令，长上下文压缩 |
| `LLMProvider` / LLMInvoker | fast / normal / vision 模型配置、统一调用、回调和错误处理 |
| `VisionAgent` / image_storage | 图片及文字理解，授权后上传 imgbb，保存图片引用和必要元数据 |

同一 HealthMate 健康助手使用 AgentSession/AgentMessage 作为对话持久化主入口。参考项目的 `app/conversation/` 保留意图、查询改写及 LLM 编排的通用能力，不需要另建一个面向用户的标准聊天产品。

### 2.3 内置工具契约

| 工具 | 主要行为 | 第一期状态 |
| --- | --- | --- |
| `diet_log` | 本人餐次增查改删，参数包括 action、日期、餐次、食物项、目标 ID / 版本 | 启用，调用 R03 共享服务 |
| `diet_plan` | 按 HealthMate 计划方向和确认规则管理计划 | 后续 R06 启用 |
| `diet_analysis` | 查本人营养目标及周期分析 | 后续 R05 启用 |
| `knowledge_base_search` | 检索健康资料并返回出处与片段 | 启用 |
| `web_search` | 使用 Tavily 按需查询公开资料 | 启用，限制通用检索词 |
| `image_generator` | 调用配置的图像生成模型并将结果存入 imgbb | 启用，需授权 |
| `calculator` / `datetime` | 数学计算、当前时间及指定时区转换 | 启用 |
| `subagent_<name>` | 执行子代理任务，按配置隔离 prompt 与工具集 | 启用 |
| MCP 工具 | 用户显式配置、启用的远程工具 | 启用，校验授权与当前选择 |

计划和分析工具可预留接口与注册位置，服务未交付时不对 Agent 宣告为可用能力。对饮食建议、假设问题和食谱讨论提供问答；查询本人餐次只读；实际写入要求用户明确指令。子代理、MCP 或其他工具也遵守此边界。

### 2.4 业务与数据流

- **聊天与 ReAct**：API 鉴权、验证消息与工具选择、读取本人会话/最小画像/长期指令，按需压缩上下文后进入 ReAct。模型选择工具，ToolExecutor 校验并执行，结果返回 Agent 继续处理或生成最终答复。
- **RAG 与搜索**：健康资料分块、嵌入、关键词与向量混合检索、融合重排序，返回来源和证据片段；Redis/Milvus 缓存按资料及用户归属约束处理，避免跨用户上下文复用。联网只提交必要通用检索词。
- **多模态**：接收用户图片，在明确授权后调用视觉模型和 imgbb 存储；明确请求 AI 图片生成时调用图片生成工具并持久化引用。展示外部存储目的、范围与服务，实际删除、保留期限和回收能力须在接入验证时明确。
- **餐次操作**：页面经饮食 API、Agent 经 `diet_log` 调用同一 R03 服务。匹配多项先澄清，校验归属、输入、版本、幂等及删除影响。一条餐次及食物项在同一事务写入，返回实际回执；失败后可回查。
- **SSE 与执行追踪**：流式推送会话标识、文本、工具调用、结果、主/子 Agent 轨迹摘要及完成事件。事件关联对应会话和调用；错误明确反馈，敏感信息脱敏。客户端展示实际工具状态和结果摘要。

**后续 R06 计划调整。** 读取已确认版本及用户选择的未来日期，生成带原版本号的草案与差异。模型返回结果只保存为草案。用户确认后在事务内复核日期、归属与版本，持久化新版本并指向它；拒绝只记录决定。并发冲突时返回最新版本供重新核对。

### 2.5 安全与配置

服务端按会话身份限制私人资源，并对工具选择、子代理、MCP 配置和外发授权做执行时校验。MCP 鉴权头加密或由受保护配置存放，仅在服务器端使用。输入校验、提示词风险检测、速率限制与日志脱敏沿用参考安全模块分层。云端密钥、数据库密码、JWT 密钥及图片存储密钥通过环境变量加载，仓库只提供示例配置。

## 3. 逻辑数据模型

全部私人实体持有用户外键或通过父记录确认归属。第一期关系数据由 PostgreSQL 承载；Milvus、Redis 用于检索和缓存。

| 实体 | 关键字段 | 用途与约束 |
| --- | --- | --- |
| users / sessions | username、password_hash、user_id、refresh_token_digest、expires_at、revoked_at | 用户名唯一，JWT 会话与退出失效关联 |
| user_personalizations / memories | user_id、用户明确提供的画像条件、长期指令、偏好、updated_at | R02 最小画像与长期记忆按账号持久化；完整健康档案随 R01 |
| agent_sessions / agent_messages | user_id、session_id、role、content、引用、created_at | 会话归属、历史消息及实际来源 |
| agent_subagent_configs | user_id、name、system_prompt、enabled、allowed_tools | 用户自定义专家与启用状态，限制工具集 |
| agent_mcp_configs | user_id、name、transport、server_config、credential_ref、enabled | 私有 MCP 配置，凭据服务端存储 |
| agent_tool_runs / trace_events | session_id、call_id、parent_call_id、source、tool、status、result_summary、timestamps | 主/子 Agent 执行轨迹及工具结果摘要，禁止记录密钥 |
| message_assets | message_id、user_id、provider、external_ref、mime_type、status | 授权下存储图片引用及状态 |
| consents | user_id、服务、用途、字段范围、授权版本、授予/撤回时间 | 外发前核对当前有效范围 |
| knowledge_sources / passages | 来源标识、URL、版本、段落、索引标识 | 健康知识资料与 Milvus 索引对应，支持实际引用 |
| meals / meal_items | user_id、record_date、meal_type、version；meal_id、food_name、quantity、unit | 一餐多项；未知份量允许空值，索引按用户、日期、餐次 |
| write_requests | user_id、operation、idempotency_key、request_digest、result_resource | 同一操作重试返回既有结果 |
| llm_usage_logs / rag_evaluations | 模块、会话/请求标识、使用量、质量结果 | 研发验证与调用观测，记录脱敏内容 |
| profiles / weights（后续 R01） | user_id、性别、年龄、身高、目标、目标体重、活动水平、偏好与限制；measured_on、kg | 每人一份档案，体重按用户和测量日唯一。档案编辑当前体重写入带日期的测量；删除最近一条后回查上一条 |
| food_catalog / item_nutrients（后续 R05） | 食物、来源版本、每 100 g 营养值；item_id、指标、可空数值、来源、换算依据 | 每项最多四个指标，每个值独立标记数据库、估算、人工或未知。保存当时换算快照，食物库更新不改写历史 |
| activities（后续 R04） | user_id、record_date、type、duration_min、可选距离及单位、version | 按用户与日期/类型检索，校验时长与单位；按记录数统计次数 |
| nutrition_targets（后续 R05） | user_id、effective_on、confirmed_at、四指标、来源、可空规则版本与输入摘要 | 仅保存已确认值。建议同日多次确认取最后一版，保留确认历史；生效日口径待评审 |
| plans / plan_versions / plan_days（后续 R06） | user_id、week_start、active_version；plan_id、version、parent_version；version_id、date、饮食与运动方向 | 用户与周唯一，版本内日期唯一；已确认版本保留完整快照，可按周回看 |
| plan_proposals（后续 R06） | user_id、week_start、base_version、日期差异、原因、decision、decided_at | 草案、接受、拒绝可追溯。决定表示对草案的操作；每日计划无需执行状态字段 |

删除餐次与关联食物项使用同一事务。资料及缓存更新保持版本一致；Redis 缓存、Milvus 语义缓存仅复用满足相同资料范围及访问权限的查询结果。后续 R05 的营养快照随记录变更更新。

## 4. 后续营养计算与统计契约（R04、R05、R07）

本节保留后续设计，由对应模块实施和验收。第一期食物项保存用户填写的原始份量及单位，未知保留空值。

- 推荐服务检查适用人群、声明与输入。无资格或资料不齐时返回原因和可行操作。适用时输出四个推荐值、输入、规则版本、单位与依据，模型只解释。正式规则包需有来源、适用条件、舍入方式和经核对的复算样例。
- 食物以每 100 g 含量乘以实际克数再除以 100。例：虚构测试食物每 100 g 蛋白质 8 g，75 g 计 6 g。鸡蛋的“个”需有可追溯的份量换算。缺少某项来源时，该项返回未知及原因，可保留其他已知指标。
- 每项统计返回已知小计、缺项条目及记录覆盖情况。没有可计入的数据时返回空值；保留真实测得的零。运动按类型返回记录数与时长。首页与分析页共用查询。
- 周内目标变更采用 PRD 待评审方案时，先按日取当日有效版本，再聚合可比较日期。周三首次确认目标，周一和周二的摄入仍在全周合计中，目标差异单独注明比较区间。若区间含缺项或漏记，则说明覆盖情况，避免给出确定的达标结论。

## 5. HTTP 接口与 SSE 契约草案

统一前缀 `/api/v1`，按 `app/api/v1/endpoints/` 组织路由。私人请求从授权会话确定当前用户，禁止信任模型自行指定的 user_id。

| 方法与资源 | 主要输入 | 输出或效果 |
| --- | --- | --- |
| POST /auth/register、/auth/login、/auth/refresh、/auth/logout | 用户名、密码、令牌 | 注册、JWT 会话、刷新或退出 |
| GET/PATCH /user/me、GET/POST/PATCH/DELETE /memories | 最小画像、长期指令、偏好 | 本人设置与有效记忆 |
| GET/POST /consents；DELETE /consents/{id} | 服务、范围、用途 | 授权与撤回 |
| GET/POST /agent/sessions；GET /agent/sessions/{id}/messages | 会话标识、分页 | 会话及历史消息 |
| POST /agent/chat | session_id、消息、图片引用、selected_tools、请求标识 | SSE 会话与 Agent 执行结果 |
| GET /agent/tools | 当前用户 | 可选择内置工具、允许的 MCP 工具与启用子代理 |
| GET/POST /agent/subagents；PATCH/DELETE /agent/subagents/{id} | prompt、允许工具、启用状态 | 本人子代理设置 |
| GET/POST /agent/mcp；PATCH/DELETE /agent/mcp/{id} | 服务地址/传输配置、鉴权头、启用状态 | MCP 配置及工具加载状态，返回脱敏信息 |
| POST /agent/images | 图片及授权上下文 | 图片引用或失败状态 |
| GET /agent/sessions/{id}/traces | 会话及调用标识 | 分层、脱敏执行轨迹 |
| GET/POST /meals；GET/PATCH/DELETE /meals/{id} | 日期、餐次、食物项、期望版本 | 本人餐次列表、详情及实际回执 |
| GET、PATCH、DELETE /profile；GET /weights；PUT、DELETE /weights/{date}（后续 R01） | 档案字段、日期、体重 | 档案、历史序列；删除前列明影响，体重明细单独管理 |
| GET、POST /activities；GET、PATCH、DELETE /activities/{id}（后续 R04） | 日期、类型、时长、期望版本 | 本人运动记录列表、详情或修改后的资源 |
| POST /nutrition/recommendations；POST、GET /nutrition/targets（后续 R05） | 资格与档案、最终四项数值；日期范围 | 推荐与依据、确认目标及历史 |
| GET /summaries、/dashboard（后续 R05、R07） | 起止日或首页日期 | 四指标及覆盖情况、目标差异、运动分组、明细引用；首页另含趋势、计划和建议状态 |
| POST /plan-proposals；GET /plan-proposals/{id}；POST /plan-proposals/{id}/decision（后续 R06） | 周起始日、限制或变更要求；接受/拒绝、选定日期、基线版本 | 草案、差异、理由；决定与生效版本 |
| GET /plans、/plans/{id}/versions（后续 R06） | 周次或计划 ID | 当前按天方向、历史版本与关联提案决定 |

SSE 消息类型沿用参考结构。

| 事件 | 内容 |
| --- | --- |
| session | 当前会话标识 |
| text | 文本内容块 |
| tool_call | 调用标识、工具名称与参数摘要 |
| tool_result | 调用标识、执行结果与状态摘要 |
| trace | 分层执行轨迹，标记主 Agent 或 subagent 来源 |
| done | 流完成状态及必要回执 |

失败在事件流中明确反馈或以 HTTP 错误返回，断流时可回查会话和操作回执。工具执行与记录写入重试应复用同一幂等标识。过期版本返回 409，输入校验失败返回 422，未登录返回 401，不可访问的私人资源返回 404。

**请求示例。** `PATCH /api/v1/meals/m1`，请求体为 `{"expectedVersion":2,"itemsToUpdate":[{"id":"i2","quantity":1,"unit":"个"}]}`。服务器核对餐次与食物归属，更新对应食物项，返回餐次 ID 及新版本；其他食物内容保留。

## 6. 本机运行与后续部署

按照参考目录使用 `deployments/docker-compose.yml` 管理 PostgreSQL、Redis、Milvus、MinIO、etcd 及持久化卷，Python 应用由 Uvicorn 启动，React 前端由 Vite 启动。环境变量、健康资料、数据库及日志持久化路径通过配置提供。具体依赖安装、基础设施与运行命令在 M1 实际验证后补入 README。

本机验收启用真实云模型、Tavily、MCP 测试服务、imgbb 与图片生成服务，记录所用配置和失败分支。后续服务器部署时核对 HTTPS、JWT、并发、数据库迁移、持久化、备份恢复及密钥配置，服务器上线另行规划。
