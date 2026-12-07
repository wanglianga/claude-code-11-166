# 高校履修与毕业预审应用（候选路线认可协议）

面向高校的履修管理与毕业预审演示系统。**全栈应用**：React + TypeScript 前端，FastAPI + SQLAlchemy + SQLite 后端，全部使用虚构院系与本地账号，不接真实学籍系统。

## 一、认可协议选择（平台只实现这一种，且全流程贯通）

题目允许两种跨要求认可协议，本平台选择并**只实现候选路线**：

1. 学生或辅导员就“具体课号 → 具体要求叶子”提交**归类候选（建议）**；
2. 分要求审核员对**明确课程集合**给**有条件认可**——认可单严格限定所列课号，不是通用许可，此阶段没有任何课程被正式占用；
3. 教务处对**整份分配**一次提交，引擎对**全部条件组合**重新校验（独占性、成绩依据、叶子认可、条件认可覆盖、整棵要求树），全部同时成立才形成**正式用途**，同一课程在整份正式分配内只出现一次。

因此：整份确认前不能把单项候选说成“已确定用于某要求”；系统不做自动枚举/最优解/无解证明，候选不成立时只说明**具体哪项不满足**，绝不宣称学生永远无法毕业；分项正式结论不等于毕业授位，整份未齐不发“已通过”。

## 二、核心业务规则

- 课程以**稳定课号**标识；同名不同课号是不同课程，互不等价。
- 学分以**整数半学分**存储（1 学分 = 2 半学分，半学分课 = 1）。
- 成绩四态：**通过 / 未通过 / 在修 / 未知**；在修不计已得，未知不计已得。
- **重修**：同一课号多次修读，只取一次有效通过（未失效通过记录中取最高 attempt）。
- 要求树为受控树：`all`（全部满足）、`at_least`（至少 N 个子组）、`credits`（最低半学分）、`leaf`（叶子标允许课号）。
- **替代**必须针对本生、源课、目标叶子、适用方案批准；未批准绝不按名字近似放行。
- **免修**只免获准的必修叶子，不增加任何学分。
- 成绩更正/方案变动/替代撤回：未确认预审依据失效；**已发正式预审保留原分配**并开更正待办，绝不改旧单冒充当时就用新成绩。
- 改投未在原认可范围内的新课，任何路线都必须补审。

## 三、目录结构

```
.
├── backend/                FastAPI + SQLite
│   ├── app/
│   │   ├── main.py         应用入口（启动自动建表+种子）
│   │   ├── models.py       ORM 模型
│   │   ├── schemas.py      Pydantic 模型
│   │   ├── auth.py         本地令牌认证
│   │   ├── workflow.py     候选/认可/整审/更正工作流
│   │   ├── seed.py         虚构院系、账号、方案、成绩种子
│   │   ├── services/rules.py  规则引擎（半学分、有效通过、树求值、整份组合校验）
│   │   └── routers/        auth/catalog/students/review/registrar/common 路由
│   ├── tests/              21 个 pytest 场景测试
│   ├── scripts/smoke_e2e.py  真实 HTTP 端到端冒烟脚本
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/               React + TypeScript + Vite
│   ├── src/pages/          登录、学生课单与候选、方案维护、分要求审查、教务整审、办理记录
│   ├── Dockerfile + nginx.conf
│   └── package.json
├── docker-compose.yml      一键启动 backend + frontend
└── data/                   SQLite 数据文件（运行后生成）
```

## 四、本地开发启动

### 方式 A：Docker Compose 一键启动（推荐验收）

```bash
docker compose up --build
# 前端：http://localhost:8080
# 后端 API 与自动文档：http://localhost:8000  （/docs 为 Swagger UI）
```

数据保存在命名卷 `audit-data` 的 `/data/app.db`。停止后 `docker compose down`（加 `-v` 同时清数据）。

### 方式 B：本地进程开发（容器内预装运行时）

后端（Python 3.12）：

```bash
cd backend
/opt/python-3.12/bin/python3 -m venv ../.venv
../.venv/bin/pip install -r requirements.txt
APP_DB_PATH=../data/dev.db ../.venv/bin/uvicorn app.main:app --reload --port 8000
```

前端（Node 22，另开终端）：

```bash
cd frontend
/opt/node-22/bin/npm install
/opt/node-22/bin/npm run dev      # http://localhost:5173 ，/api 自动代理到 8000
```

## 五、演示账号（密码均为 `123456`，全部为虚构本地账号）

| 账号 | 岗位 | 用途 |
| --- | --- | --- |
| `linxiao` | 学生林晓 | X/Y/Z 第 0–3 日主场景 |
| `wangmian` | 学生王勉 | 半学分、重修、同名异课号、替代/免修边界案例 |
| `sudao` | 苏辅导员 | 代学生调整归类、代提异议 |
| `chenadmin` | 学院管理员 | 课程目录、要求树、成绩事实、替代、免修维护 |
| `zhoufj` | 周老师 | 基础要求审核员（FOUNDATION 子树） |
| `wuxx` | 吴老师 | 选修要求审核员（ELECTIVE 子树） |
| `sunqt` | 孙老师 | 子组要求审核员（AT_LEAST 子树） |
| `zhengjw` | 郑老师 | 教务处：整份正式预审、异议答复、更正待办 |

## 六、验证方式

### 1. 自动化测试（已实际执行）

```bash
cd backend
../.venv/bin/python -m pytest tests -q          # 21 passed
../.venv/bin/python scripts/smoke_e2e.py        # 真实 HTTP 端到端，SMOKE E2E OK
cd ../frontend && /opt/node-22/bin/npx tsc -b   # 类型检查 0 错误
/opt/node-22/bin/npm run build                  # 生产构建成功
```

测试覆盖：四态成绩与半学分、重修一次有效通过、同名异课号不等价、受控树（all/at_least/credits/leaf）、免修不增学分、替代的本生范围与撤回、X/Y/Z 完整时序、双岗同时占 X 拦截、在修 Z 不计分、两认可单不能凑 6 学分、成绩更正后已发预审保原分配+开待办、异议答复、真实办理时间线。

### 2. 手工演示剧本（页面操作，对照题目要求）

**主场景（林晓 linxiao）**

1. 第 0 日：林晓提交 `X101→FOUNDATION_LEAF`、`Y102→FOUNDATION_LEAF`；周老师（zhoufj）在“分要求审查”页分别给有条件认可。学生页两候选显示**“有条件认可”**，正式用途仍为空。
2. 第 1 日：林晓改提交 `X101→ELECTIVE_LEAF`。教务此时整审会被拦截（缺选修岗有条件认可），只产生草案。
3. 第 2 日：吴老师认可 X101；林晓提交 `H051→GROUP_B_LEAF`，孙老师认可。
4. 教务（zhengjw）“正式整审”页：尝试把 X101 同时分给基础与选修 → 被拦截（同一课程只能出现一次）；尝试选修用在修的 Z103 → 被拦截；提交 `Y102→基础、X101→选修、H051→子组B` → **正式确认**，学生页三项均变“正式用途”。
5. “办理记录”页可按真实日序查看请求、认可、拦截、确认。

**边界与失效（王勉 wangmian + 学院 chenadmin）**

- 学生页可见 H050/H051/H052 为 1 半学分；R201 第一次未通过、第二次重修通过只计一次；N301/N302 同名不同课号，提交 N302 到只允许 N301 的叶子会被指出不在允许范围。
- 学院页对王勉已确认预审所依赖的 Z103 成绩做更正（通过→未通过）：预审状态变“依据失效·待更正”，**原正式用途保留**，更正待办出现，旧成绩行标记失效且可查。
- 学院页在新整审同刻撤回 S401 的替代：再次整审时 S401 不再被基础叶子接受，提示具体叶子与课号。
- 对 GROUP_A_LEAF 批准免修：树中该叶子显示满足但学分为 0（免修不增学分）。

## 七、API 摘要

- `POST /api/auth/login` 本地账号登录，返回令牌；其余接口均需 `Authorization: Bearer <token>`。
- 课程/方案：`/api/courses`、`/api/programs/{id}/tree`、`/api/programs/{id}/nodes`
- 学生事实：`/api/students/{id}/grades|substitutions|exemptions|candidates|candidate-stages|audit-state|objections`
- 审核：`/api/review/pending-candidates|decide|approvals|approvals/withdraw`
- 教务：`/api/registrar/formal-reviews|correction-todos|objections`
- 时间线：`/api/audit-logs`

完整接口与字段以运行后的 `http://localhost:8000/docs`（Swagger UI）为准。
