# HealthMate 开发阶段与验收

第一期范围为完整 R02 Agent 技术能力、R03 饮食记录及其共同基础，以 [PRD 第 5–7 节](PRD.md) 的 R02-01 至 R02-26、R03-01 至 R03-11 和共同验收为准。工程目录见 [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)。任务、进度、验收证据统一维护于本文件。

## 第一期开发阶段

**当前阶段：M1 本机工程与公共基础（进行中）。** M0 设计评审已由项目负责人确认通过，M1.1 工程骨架与 Docker 配置已交付，Docker 实际运行与重启持久化验证通过，M1.1 验收通过。

| 阶段 | 前置条件 | 交付物 | 验收重点 | 状态 |
| --- | --- | --- | --- | --- |
| M0 设计评审 | 用户确认一期完整 Agent 与 R03 | PRD、TRD、技术栈、项目结构、验收清单及两张设计图 | 需求和目录对应一致，计划/分析工具后续启用，具体依赖与模型配置在实施阶段落实 | 验收通过 |
| M1 本机工程与公共基础 | M0；落实依赖、基础设施及运行配置 | app/frontend 工程、Docker Compose 基础设施、PostgreSQL/Redis/Milvus 连接、账号/JWT、外发授权与安全 | 按 README 启动 PostgreSQL、Redis、Milvus、MinIO、etcd、前后端；两个账号注册/登录/退出、权限、限流和授权检查；数据重启可回查 | 进行中 |
| M2 Agent 核心与多轮会话 | M1；落实 fast/normal 模型 | AgentService、BaseAgent/ReAct、AgentHub、LLM Provider、上下文压缩、会话持久化、SSE | R02-01 至 R02-03、R02-11、R02-21；验证基础工具 ReAct（R02-13）、SSE（R02-22）及主 Agent 轨迹（R02-23） | 未开始 |
| M3 RAG、搜索、画像与记忆 | M2；落实健康资料、Embedding/Reranker、Tavily | 健康数据加载、Milvus/BM25 混合检索、重排序、Redis/Milvus 缓存、Tavily、最小画像及长期记忆 | R02-04 至 R02-09、R02-15、R02-25；R02-07 的本人饮食部分在 M5 完成 | 未开始 |
| M4 R03 共享饮食服务及页面 | M1 | 日期、餐次、多食物项、共享服务、页面增查改删、事务、版本、幂等 | R03-01；完成双入口用例中页面和服务侧部分；单独验证刷新、重登、缺项、歧义、删除影响与隔离 | 未开始 |
| M5 Agent 工具、Subagent 与 MCP | M2、M3、M4 | 饮食工具、计算器、日期时间、知识/搜索工具、AgentHub 选择、内置/自定义子代理、用户 MCP 配置及分层轨迹 | R03-01 至 R03-11；R02-07、R02-10、R02-12、R02-13、R02-16 至 R02-18、R02-20、R02-22 至 R02-24。暂未实现的计划/营养工具不启用 | 未开始 |
| M6 多模态及图片 | M2；落实视觉、图像生成、imgbb 配置与授权 | 图片上传和理解、图片生成工具、引用持久化、外发及错误反馈 | R02-14、R02-19、R02-26；与 M5 联调显式饮食记录指令 | 未开始 |
| M7 一期集成验收 | M1–M6 | 本机真实服务演示及测试报告 | 两模块全部 37 项独立验收、共同场景及公共基础回归通过，真实 LLM、检索、Tavily、MCP、图片存储和生成单列证据 | 未开始 |

M3、M4 与 M6 可按前置依赖并行。健康助手是独立核心模块，饮食记录是其可调用业务工具之一。

### M1 分批开发安排

| 任务 | 负责人 | 前置条件 | 交付物 | 状态 |
| --- | --- | --- | --- | --- |
| M1.1 工程骨架与 Docker 基础配置 | 开发 Agent | M0 已通过 | 最小可运行前后端、五项基础设施 Compose、环境配置、依赖锁定、本机启动说明和自测结果 | 已交付，自测通过 |
| M1.1 Docker 实际运行验证 | 测试 Agent | 本机 Docker 环境就绪 | 五项容器健康状态、真实数据库/缓存连接、重启持久化证据 | 独立验收通过 |
| M1.2 账号及公共安全 | 待分配 | M1.1 工程基础 | 账号/JWT、授权、数据隔离、限流、安全机制及对应验收 | 未开始 |

## 后续规划

第一期结束后，再确认后续模块的阶段编号、顺序、技术细节和验收排期。R05 完成后启用营养分析工具，R06 完成后启用计划管理工具，R01 完成后扩展画像字段。以下保留原计划能力及对应验收重点。

| 需求 | 保留的建设内容 | 后续验收重点 |
| --- | --- | --- |
| R01 档案与体重 | 个人档案、按日体重测量、供健康助手使用的档案条件 | 补录旧体重不覆盖最近体重，更新档案后核对个人化问答 |
| R04 运动记录 | 页面及聊天增查改删、按类型统计次数和时长 | 删除重复运动后统计仅计剩余记录，模糊对象先澄清 |
| R05 营养目标与分析 | 食物营养库、份量换算、AI 估算、缺项处理、规则推荐及四项指标、日周统计 | 可复算推荐值，逐项修改后确认，取消保留原目标，核对真实已知小计、数据来源与缺项 |
| R06 周计划 | 按天给出方向、确认与调整、差异和历史版本 | 草案与拒绝不覆盖原计划，接受后只改选定后续日期，自愿记录且无完成率 |
| R07 完整健康首页 | 今日安排、营养与运动、体重趋势和 AI 回顾 | 各指标可回查原始明细，无记录日期留空，账号切换后显示各自数据 |

后续完整产品验收保留 PRD 第 8 节的原演示脚本。服务器部署另行排期。现有静态 Demo 为页面参考。

## 进度与验收记录

| 项目 | 当前状态 |
| --- | --- |
| R02-01 至 R02-26 | 全部未执行 |
| R03-01 至 R03-11 | 全部未执行 |
| 共同验收 | 未执行 |
| 公共基础回归 | 未执行（含并发版本保护、外发授权撤回） |
| 现有静态 Demo | 历史构建与浏览器导航检查通过，仅供界面参考 |

M0 验收记录：项目负责人已审阅设计文档与阶段安排，确认验收通过。下一步进入 M1，落实具体依赖、基础设施及运行配置。

### M1.1 开发自测（2026-12-20）

环境为 Windows，Python 3.12.7、Node.js 22.14.0、npm 10.9.2。Docker 尚未安装，用户已确认延后真实容器验证。

| 检查项目 | 实际结果 | 复现方式或证据位置 |
| --- | --- | --- |
| 后端依赖锁定和安装 | 通过，`pip check` 无损坏依赖，全部固定版本可在本机环境解析 | `requirements.txt`，`python -m pip install -r requirements.txt`、`python -m pip check` |
| 健康与配置测试 | 5 项通过，包含模拟就绪与部分失败、配置优先级、密码中特殊字符及 Compose 静态合同 | `tests/test_health.py`、`tests/test_config.py`、`tests/test_compose_config.py`，`python -m pytest -q` |
| FastAPI 实际启动 | 通过，`/api/v1/health` 返回 HTTP 200；数据库未启动时 `/api/v1/health/ready` 返回 HTTP 503，PostgreSQL、Redis、Milvus 均显示 unavailable | `python -m app`、`app/api/v1/endpoints/health.py` |
| 正式前端 | 依赖安装、TypeScript 类型检查、Vite 生产构建通过，依赖扫描 `npm audit` 返回 0 项已知漏洞 | `frontend/package-lock.json`、`npm run build`、`npm audit` |
| 前后端实际联通 | Chrome 打开 `http://127.0.0.1:5174/` 显示后端连接正常，点击重新检查成功；页面无控制台错误或警告 | `frontend/src/App.tsx`、Vite 转发 `/api/v1/health` 返回 HTTP 200 |
| Docker Compose 配置 | 五个服务的 YAML、固定版本、环境变量、健康检查、数据卷、端口及服务依赖静态检查通过 | `deployments/docker-compose.yml`、`tests/test_compose_config.py` |
| 镜像与源码可用性 | PostgreSQL、Redis、Milvus、etcd 和 MinIO 构建的两个基础镜像标签可查询。MinIO 官方历史镜像已无法获取，已改为从原版本固定官方提交 `f79a4ef4d0dc3e6562cad0d1d1db674bc8c75531` 构建 | `deployments/minio/Dockerfile`，官方 Git tag 与源码可访问性检查 |

自测期间发现 Windows 默认 GBK 编码导致配置读取及依赖清单解析失败，已显式采用 UTF-8 并复测通过。后端测试存在一条 Starlette/AnyIO 弃用提示，测试仍全部通过。实际 MinIO 镜像构建、Compose 命令校验、容器健康、数据库真实连接和重启持久化均待 Docker 环境就绪后验证。本次结果为开发自测，M1 的独立测试及整体验收待后续执行。

### M1.1 独立验收：容器重启持久化（2026-12-20）

测试 Agent 在 Windows、Python 3.12.7、本机真实 Docker Compose 环境中执行。使用现有 `app/database/session.py` 和 `app/database/clients.py` 的连接工厂，测试标识为 `m11_qa_1a2924a4393`，数据标记为 `m11_qa_1a2924a4393_persist`。所有时间均为北京时间（UTC+8）。

| 检查项目 | 重启前（15:11:20） | 重启后（15:14:22–23） | 结论 |
| --- | --- | --- | --- |
| PostgreSQL | 独立表内已提交 `id=1` 和上述数据标记 | 新连接按原记录查询，ID 和数据标记完全一致 | 通过 |
| Redis | 独立 key `healthmate:qa:m11_qa_1a2924a4393`，值为上述数据标记，TTL=-1，AOF 已开启 | 新连接取值与 TTL 完全一致 | 通过 |
| Milvus | 独立 collection 内 `id=1`、向量 `[1.0, 0.0]` 和上述数据标记，已 flush | 新客户端加载 collection，以 Strong 一致性按 ID 查询，原向量及标记完全一致 | 通过 |
| 容器及后端就绪 | 五项服务 healthy，readiness 返回三项 ok | 五项服务恢复 healthy，`/api/v1/health/ready` 返回 HTTP 200、PostgreSQL/Redis/Milvus 均为 ok | 通过 |

在项目根目录实际执行 `docker compose --env-file .env -f deployments/docker-compose.yml config --quiet` 及 `docker compose --env-file .env -f deployments/docker-compose.yml restart`，命令退出码均为 0。`docker inspect` 证实五个容器 ID 未变且启动时间更新。

| 容器 | ID（前 12 位） | 重启前启动时间 | 重启后启动时间 |
| --- | --- | --- | --- |
| PostgreSQL | `6e3a814c8945` | 14:58:03 | 15:13:05 |
| Redis | `6906e4caf19e` | 14:58:02 | 15:13:05 |
| Milvus | `4abd8e630c76` | 14:58:14 | 15:13:08 |
| MinIO | `bbb4c98d7b64` | 14:58:02 | 15:13:05 |
| etcd | `6403dfa41c7c` | 14:58:03 | 15:13:08 |

Milvus 在启动期间出现依赖连接及协调组件暂未就绪的警告，随后在 180 秒等待时限内自动恢复健康，未额外重启。Milvus 的 flush 与回读覆盖 MinIO、etcd 集成链路，未对两者独立执行对象存储或 KV 读写。15:14:32 删除并核实本轮创建的独立表、Redis key、collection，清理后五项服务仍健康，readiness 仍返回 HTTP 200。

**验收结论：M1.1 Docker 实际运行验证通过，重启持久化 3/3 通过。** 本轮未发现阻塞缺陷，M1.2 及 M1 整体业务验收待执行。

进入阶段时记录负责人、依赖及待决项；结束时在本文件追加实际验收结果、证据位置、遗留缺陷与复测结果。模拟服务注明范围，最终云端验收需单独记录真实调用。阶段通过以实际证据为准。
