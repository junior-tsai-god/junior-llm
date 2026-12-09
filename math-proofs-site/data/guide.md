# 前沿实验室数学证明原材料包（2021–2026，近期优先）

> **入选门槛（源码过滤口径）**：本原材料包**仅收录实际提供公开源代码的数据来源**（包括 `.lean` 可机检证明脚本、`.lean`/`.thy`/`.v`/`.mm` 形式化题面源码，或 `.py`/`.sh` 等证明代理、校验器、构造程序与评测 harness 源码）；已严格剔除纯自然语言 PDF/TXT 公告、仅含自然语言日志与评审归档而无主体源码的基准，以及仅公开模型权重文件（safetensors/config）但未公开对应训练/推理/证明源代码仓库的条目（详见文末剔除清单）。  
> **最新核查日期（`accessed_date_cst`）**：2026-12-09（UTC+8；首轮核查 `2026-12-04`，二轮查漏与源码过滤 `2026-12-07`，三轮流体/Yang–Mills/DeepMind 补录与 `openai/math` 刷新于 `2026-12-09`，以下所有日期均已统一换算为东八区日期）  
> **日期口径说明**：本报告与 `sources.csv` 严格区分三个时间字段——**发布/建仓日（`published_date`）**指 GitHub 仓库创建日或官方首次发布日；**最新提交/更新日（`latest_commit_date`）**指 GitHub 仓库最近一次推送日；**本次查阅日（`accessed_date_cst`）**如实记录该条目的实际人工/API 核验日期（`2026-12-04`、`2026-12-07` 或 `2026-12-09`）。  
> **覆盖范围**：共逐项核验并保留 **50** 项含公开源代码的一手原材料（2025–2026 近期条目 **42** 项 + 2021–2024 早期里程碑公开代码/语料 **8** 项），覆盖 **OpenAI（8）**、**Anthropic / Claude（10）**、**Google DeepMind（8）** 及 **其他代表性团队（24）**。  
> **配套交付**：机器可读索引见 [`data/sources.csv`](./data/sources.csv)（与本文条目 ID、三类日期、分类、路径及许可完全同步）。

---

## 一、筛选维度与材料分类口径

为避免将纯自然语言证明文本、仅含 `sorry` 占位的形式化题面以及真正可由证明助手内核校验的形式证明混为一谈，本原材料包在“全部包含公开源代码”的基础上，采用四个正交维度与 **7 项互斥语义的材料类型标签**：

| 维度 | 取值枚举与定义 | 统计分布（共 50 项） |
|---|---|---|
| **所属机构分组 (`org_group`)** | `OpenAI` / `Anthropic / Claude` / `Google DeepMind` / `其他代表性团队` | 8 / 10 / 8 / 24 |
| **来源属性 (`source_type`)** | `官方` / `第三方` | 34 / 16 |
| **表达模态 (`modality`)** | `形式化` / `自然语言` / `混合` | 37 / 3 / 10 |
| **时期分组 (`era`)** | `2025-2026近期` / `早期里程碑(2021-2024)` | 42 / 8 |
| **材料类型 (`artifact_types`，可多选)** | `可机检证明脚本`（Lean 4 等可机检完整证明）/ `自然语言证明文本`（随源码仓附带的 PDF/TeX/JSONL 证明输出）/ `形式化题面(含sorry)`（仅含陈述与 `sorry` 占位，不含完整证明集）/ `题库`（题目与标注语料）/ `代码`（求解器、Agent 底座、验证服务、Python 构造与评测脚本）/ `权重`（可下载模型参数）/ `评测`（评测框架、评分集、Comparator/SafeVerify 核验配置） | 可机检证明脚本 27、评测 27、形式化题面(含sorry) 25、代码 24、题库 17、自然语言证明文本 9、权重 7 |

### 2025–2026 关键观察（基于一手公开产物）

1. **竞赛与研究级证明两条路线并行演化**：2025 年 7 月 IMO 2025 期间，Google DeepMind（Gemini Deep Think，经 IMO 官方协调员评分 35/42）与 OpenAI（实验模型，由 3 位前 IMO 奖牌得主评分 35/42）公开了纯自然语言证明文本；Harmonic（Aristotle，5/6）与 ByteDance（Seed-Prover，赛中 4/6、赛后 5/6）公开了 Lean 4 形式化证明脚本。进入 2026 年，OpenAI（`openai/ten-proofs`、`openai/math`）、Anthropic（`anthropics/fermats-last-theorem`、`anthropics/formal-math` 以及 2026 年 11 月 Levent Alpöge 与 Claude 合作发布的黎曼猜想/GRH Lean 4 证明及其压缩版 `lsernau/grh-lean`）与 Google DeepMind（`google-deepmind/superhuman` 下的 `aletheia/` 与 `leap/`、`formal-conjectures`）进一步公开了研究级定理与开放猜想相关材料。
2. **形式化核验的边界日益清晰**：随着多智能体系统（如 Prove2Me、LEAP、Archon）产出数万至上千万行 Lean 4 代码，社区开始采用 **Palomar 模板 + Lean FRO Comparator + 独立内核（nanoda / con-leche / con-ron）+ `formalization.yaml`** 来分离陈述与证明。以 2026 年 11 月 20 日 Alpöge 与 Claude 发布的黎曼猜想/GRH 证明为例：尽管 Lean FRO 与 Mathlib Initiative 于 11 月 21 日联合认证了形式陈述匹配与多内核校验通过，但官方与社区均明确区分**“机器形式校验通过”与“人类数学理解与同行评议接受”**——截至 2026-12-04，尚无数学家通读该证明，亦无配套人类可读论文。更一般地，**形式内核能机械验证“从给定前提与公理到形式化定理”的逻辑推导，但无法自动保证形式化陈述忠实于原自然语言命题，也无法自动排除定义中的退化或偷换条件**；此外，大型项目的 Mathlib 依赖与外部核验工具链本身构成可信计算基，关键定义与陈述仍须由数学家结合 `Statement.lean`、`Challenge.lean` 与 `DEVIATIONS.md` 审慎审查。
3. **开源权重与本地验证底座逐步完善**：自然语言侧有 `DeepSeek-Math-V2`（685B，Apache-2.0，附 IMO 2025 / Putnam 2024 原始输出）；形式化侧有 `Goedel-Prover-V2`（8B/32B，单机友好）、`DeepSeek-Prover-V2`（7B/671B）、`LongCat-Flash-Prover`（560B MoE，MIT）与 `kimina-lean-server`（Docker 化并发 Lean 4 验证服务）。

---

## 二、最值得先取用的 14 项核心原材料（Quick-Start 清单）

| 优先级 | ID | 机构 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可 | 推荐首取理由 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `ant-rh-grh-lean` | Anthropic (Alpöge / Sernau et al.) | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-11-26 | 2026-11-26 | Apache-2.0 | 基于 Levent Alpöge 与 Claude 于 2026-11-20 发布的黎曼猜想与狄利克雷 L-函数 GRH 证明，经 Anthropic 同事压缩为约 30 万行可读版与 7.6 万行精简版，普通工作站（12 核/24GB）即可编译复核（需注意：目前仅通过机器形式校验，无人类可读论文）。 |
| 2 | `ant-formal-math` | Anthropic | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);评测 | 2026-08-07 | 2026-12-03 | Apache-2.0 | 6 个独立 Lake 前沿研究项目（含 8 月的 ζ 零点 67.25% 下界 `zeta23/` 与 12 月新并入的 `isp-hilbert-spaces/`），每项均将论文、`Statement.lean`、`Challenge.lean`、`Solution.lean` 与 `comparator.json` 清晰分层，便于分模块编译与陈述审计。 |
| 3 | `oai-navier-stokes-euler` | OpenAI | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-09-08 | 2026-09-10 | Apache-2.0 | 带光滑紧支撑外力 3D Navier–Stokes（Clay 备选方案 C/D）与无外力 3D Euler 爆破的完整 Lean 4.34.0-rc2 源码（约 33.7 MB），已获第三方多内核重编（注意不解决无外力 NS A/B，且手稿细节仍有学术争议）。 |
| 4 | `oai-yang-mills` | OpenAI & Yang–Mills Group | 第三方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测;代码 | 2026-11-11 | 2026-11-25 | Apache-2.0 | 独立评估组公开的 OpenAI 4D 纯 Yang–Mills 存在性 Lean 4 构造（约 64.8 MB Lean）与评估报告，验证 Wilson 格点标度极限满足 OS/Wightman 公理（明确不含 mass gap）。 |
| 5 | `oai-ten-proofs` | OpenAI | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-08-06 | 2026-08-06 | Apache-2.0 | 10 项数学/TCS 前沿定理的 Lean 4.32.0 可机检证明证书（含 Erdős 146/180/183）及独立 `ComparatorChallenges/` 挑战题面，可按单模块构建复核。 |
| 6 | `oai-math` | OpenAI | 官方 | 混合 | 自然语言证明文本;可机检证明脚本;形式化题面(含sorry);评测 | 2026-10-07 | 2026-12-05 | Apache-2.0 | 当前公开体量较大的研究级数学原始语料（730+ 篇手稿 / 375+ 家族，约 42% 含 Lean 4 形式化，内含 Sogge 局部光滑 Family 079、ETH 证伪 Family 378 与 12-05 新增 6 篇怪异四维球面形式化）。 |
| 7 | `gdm-formal-papers` | Google DeepMind | 官方 | 形式化 | 可机检证明脚本;代码;评测 | 2026-12-05 | 2026-12-09 | Apache-2.0 | Google DeepMind 于 2026-12-05 新开源的 AI 生成数学与计算机论文 Lean 4 形式化开放合集与共享基础库 `PaperLib`（约 2.2 GB Lean 源码）。 |
| 8 | `gdm-superhuman` | Google DeepMind | 官方 | 混合 | 题库;形式化题面(含sorry);可机检证明脚本;自然语言证明文本;评测 | 2025-10-30 | 2026-12-03 | Apache-2.0 / CC-BY-4.0 | 同时汇总 **IMO-Bench**（题库、评分集与 Lean 4.27 形式化题面）、**LEAP** 可机检 Lean 4 证明（`leap/solutions/`）及 **Aletheia** 自然语言研究证明（`aletheia/`）。 |
| 9 | `gdm-formal-conjectures` | Google DeepMind | 官方 | 形式化 | 形式化题面(含sorry);题库;代码;评测 | 2025-05-12 | 2026-12-04 | Apache-2.0 | 持续高频维护的 2,615+ 条 Lean 4 形式化陈述库（含 1,029+ 条尚未公开标准解答的开放猜想与冻结评测子集，有助于降低评测污染风险）。 |
| 10 | `leanfro-comparator-eval` | Lean FRO | 官方 | 形式化 | 代码;评测;形式化题面(含sorry) | 2025-06-06 | 2026-12-05 | Apache-2.0 | 2026 年形式证明审计的底层标准组件：沙箱化裁决器 `comparator`（被 Anthropic、OpenAI、Palomar、GRH 广泛采用）与官方高难形式化评测榜单 `lean-eval`。 |
| 11 | `axiom-cfsg` | Axiom Math | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-10-27 | 2026-12-02 | Apache-2.0 | 有限单群分类定理（CFSG）的零 `sorry` Lean 4 形式证明仓库（需同步审视其依赖的 `TauCeti` AI 生成群定义库）。 |
| 12 | `ant-flt` | Anthropic | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-09-04 | 2026-09-24 | Apache-2.0 | Anthropic 公布的费马大定理端到端 Lean 4.33.1 可机检证明（约 1,300 万行 / 29,500 中间定理），经 Lean 内核、Comparator 与 nanoda 三重校验，适合研究大规模形式工程。 |
| 13 | `ds-math-v2` | DeepSeek | 官方 | 自然语言 | 权重;自然语言证明文本;代码;评测 | 2025-11-27 | 2025-12-01 | Apache-2.0 | 公开 44.6KB Python 自验证评测编排源码（`inference/main.py` 等）、685B Apache-2.0 权重与 IMO 2025 / CMO 2024 / Putnam 2024 / IMO-ProofBench 全量输出。 |
| 14 | `axiom-putnam2025` | Axiom Math | 官方 | 形式化 | 可机检证明脚本;评测 | 2025-12-20 | 2026-01-10 | MIT | Putnam 2025 全部 12 题（A1–B6）Lean 4.21.0 可机检证明 + `SafeVerify.lean` 校验器，一行 `lake run verify` 即可核验，MIT 许可易于复用。 |

---

## 三、分机构逐项核验清单（本次查阅日：`2026-12-04` / `2026-12-07` / `2026-12-09` UTC+8）

### 3.1 OpenAI（8 项：近期 5 项 + 早期里程碑 3 项；已剔除纯自然语言 PDF/TXT `oai-first-proof` 与 `oai-imo-2025`）

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `oai-math` | [openai/math](https://github.com/openai/math) | 官方 | 混合 | 自然语言证明文本;可机检证明脚本;形式化题面(含sorry);评测 | 2026-10-07 | 2026-12-05 | Apache-2.0 | `CONTENTS.md`, `overview.pdf`, `preprints/Local-smoothing-for-the-Euclidean-wave-equation-October-25-2026/`, `reasoning_traces/`, `lean/OAI/`, `lean/docs/079.md`, `lean/docs/378.md`, `lean/ComparatorChallenges/LocalSmoothing.lean` | 生成模型为内部未公开模型（平均每题约 3 小时思考算力），无法复现生成过程；约 42% 顶层结果含 Lean 4 可机检证明与 Comparator 挑战题面——显式包含**任意维度 Sogge 局部光滑猜想（Family 079）**、**ETH 证伪（Family 378）**及 **2026-12-05 新增 6 篇怪异四维球面形式化**；其余约 58% 为未形式化手稿，独立核验仍开放且可能含错。 |
| `oai-ten-proofs` | [openai/ten-proofs](https://github.com/openai/ten-proofs)（[官方博客](https://openai.com/index/ten-advances-in-mathematics/) / [论文 PDF](https://cdn.openai.com/pdf/ten-proofs-oai.pdf)） | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-08-06 | 2026-08-06 | Apache-2.0 | `All.lean`, `SpherePacking.lean`, `MetricCodes.lean`, `NonSoficGroup.lean`, `ConnesRigidity.lean`, `Permanent.lean`, `QuantumParallelRepetition.lean`, `GapCVP.lean`, `EhrhartVolumeInequality.lean`, `MulticolorTriangleRamsey.lean`, `CompactnessAndDegeneracy.lean`, `ComparatorChallenges/` | 闭源模型生成；固定 Lean 4.32.0 + Mathlib，可按锁定工具链执行 `lake build` 与 Comparator 校验，但单文件 125KB–5.3MB 编译耗内存，且须人工审计 `ComparatorChallenges/` 陈述与论文语义一致性。 |
| `oai-prm800k` | [openai/prm800k](https://github.com/openai/prm800k) | 官方 | 自然语言 | 题库;评测;代码 | 2023-04-14 | 2023-06-02 | MIT | `prm800k/data/`, `prm800k/grading/`, `setup.py` | **早期里程碑（已归档）**；公开 Python 评测与标准化源码（`grader.py`、`math_normalize.py`）及 80 万条 MATH 步骤级人工标注，不含 GPT-4 / PRM 权重。 |
| `oai-minif2f` | [openai/miniF2F](https://github.com/openai/miniF2F)（[arXiv:2109.00110](https://arxiv.org/abs/2109.00110)） | 官方 | 形式化 | 形式化题面(含sorry);题库;评测 | 2021-05-04 | 2023-08-16 | Apache-2.0 (Lean/Isabelle) / MIT (Metamath) / FreeBSD (HOL Light) | `lean/src/valid.lean`, `lean/src/test.lean`, `isabelle/`, `metamath/`, `hollight/`, `leanpkg.toml` | **早期里程碑（已归档）**；主体为形式化题面（多以 `sorry` 占位，仅附少量示例证明），Lean 部分停留在 Lean 3，且测试集在 2026 年前沿系统已接近饱和，部分题面存在已知瑕疵。 |
| `oai-gsm8k` | [openai/grade-school-math](https://github.com/openai/grade-school-math) | 官方 | 自然语言 | 题库;代码 | 2021-10-21 | 2024-01-21 | MIT | `grade_school_math/data/`, `grade_school_math/calculator.py`, `grade_school_math/train.py` | **早期里程碑（已归档）**；8.5K 小学算术应用题与验证器基线代码，属算术多步推理而非高等定理证明，现已饱和。 |
| `oai-plby-lean-proofs` | [plby/lean-proofs](https://github.com/plby/lean-proofs)（Boris Alexeev，OpenAI 研究员个人仓） | 第三方（研究员个人仓） | 形式化 | 可机检证明脚本 | 2025-11-23 | 2026-11-13 | 未附 LICENSE | `src/latest/`, `ErdosProblems/`, `HundredTheorems/`, `Arxiv/`, `BorisBukh/`, `MathOverflow/`, `data/sources.yaml` | 混合收录 ChatGPT/OpenAI 模型与 Harmonic Aristotle 辅助产出的 Erdős 问题及 Wiedijk 100 定理证明（逐题归属见 `data/sources.yaml`）；全量构建耗时数小时且未附开源许可。 |
| `oai-navier-stokes-euler` | [openai/NavierStokesAndEuler](https://github.com/openai/NavierStokesAndEuler)（[官方博客](https://openai.com/index/navier-stokes-solution/)） | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-09-08 | 2026-09-10 | Apache-2.0 | `NavierStokes.lean`, `NavierStokes/`, `Euler.lean`, `Euler/`, `ComparatorChallenges/`, `formalization.yaml` | 闭源内部系统生成（GPT-6 Astra 形式化）；约 33.7 MB Lean 4.34.0-rc2 源码，已获第三方（`FuturePresentLabs/ns-verify`、`rayman813`）独立复现 Lean 内核、Comparator 与 nanoda 校验，仅用三大标准公理；仅覆盖带光滑紧支撑外力的 Clay 备选方案 (C)(D) 与无外力 3D Euler，**不解决无外力 NS (A)(B)**，且后续讨论对手稿压力通量估计及手稿/代码对应关系存争议。 |
| `oai-yang-mills` | [yang-mills-group/YM](https://github.com/yang-mills-group/YM)（副仓：[yang-mills-group/OpenAI-YM-20261028](https://github.com/yang-mills-group/OpenAI-YM-20261028)） | 第三方（独立评估组） | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测;代码 | 2026-11-11 | 2026-11-25 | Apache-2.0 | `submissions/`, `docs/assessment-1.pdf`, `OpenAI-YM-20261028:Challenge.lean,Solution.lean,Construction.lean,Verify.lean` | 独立评估组公开的 OpenAI 2026-10-28 4D 纯 Yang–Mills 存在性 Lean 4 源码（约 64.8 MB Lean + 105 KB Python）与首份评估报告，干净重编与 Comparator 通过，验证 4D Wilson 格点标度极限满足 OS/Wightman 公理；**明确不含 mass gap 证明，亦未证明无限体积极限唯一性**，OpenAI 非形式手稿未公开。 |

---

### 3.2 Anthropic / Claude（10 项：官方 3 项 + 第三方 Claude 生态与合作验证 7 项）

> **关于黎曼 ζ 函数相关两项成果的区分说明**：Anthropic 团队在 2026 年先后发布了两项与黎曼 ζ 函数密切相关的独立成果——（1）**2026 年 8 月**在 `anthropics/formal-math/zeta23/` 发布的 `arXiv:2608.13637`（Alpöge & Furman，证明至少 **67.25%** 非平凡零点为单零点且在临界线上，属于部分下界推进，并非黎曼猜想本体）；（2）**2026 年 11 月 20 日** Anthropic 数学家 Levent Alpöge 与 Claude 合作发布的**黎曼猜想与狄利克雷 L-函数广义黎曼猜想（GRH）Lean 4 形式化证明**（原版约 1,740 万行/175,187 模块，后由 Anthropic 同事压缩至 `lsernau/grh-lean`，并由 Lean 社区持续维护于 `leanprover-community/riemann-hypothesis`）。

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `ant-formal-math` | [anthropics/formal-math](https://github.com/anthropics/formal-math) | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);评测 | 2026-08-07 | 2026-12-03 | Apache-2.0 | `zeta23/`, `3sum-apsp/`, `eth/`, `vp-vnp/`, `lattices/`, `isp-hilbert-spaces/`（各子目录含 `Statement.lean`, `Challenge.lean`, `Solution.lean`, `comparator.json`, `paper.pdf`/`paper.tex`, `DEVIATIONS.md`） | 各子目录锁定 Lean 4.33–4.34 工具链，可按锁定配置在本地用 Lean 内核、Comparator 与 nanoda 复现编译与核验；生成端为内部 Claude 管线不可复现，`lattices/` 暂未提交 Palomar；其中 `zeta23/` 证明的是至少 67.25% 零点在临界线上的单零点下界，并非黎曼猜想本体。 |
| `ant-rh-grh-lean` | [lsernau/grh-lean](https://github.com/lsernau/grh-lean)（[Lean FRO & Mathlib 联合验证声明](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) / [原始说明归档 remark.pdf](https://web.archive.org/web/20261120141958/https://alpo.ge/remark.pdf)） | 官方（Anthropic 研究员与同事合作发布） | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-11-26 | 2026-11-26 | Apache-2.0 (`Copyright 2026 Anthropic, PBC`) | `grh/GUIDE.md`, `grh/Challenge.lean`, `grh/src/Statements.lean`, `grh/src/Main.lean`, `grh/comparator.json`, `grh/scripts/`, `grh-compact/`, `LICENSE`, `NOTICE` | 基于 Levent Alpöge 与 Claude 于 2026-11-20 发布的 1,740 万行原始证明，由 Anthropic 同事压缩重构为 `grh/`（约 30 万行可读版）与 `grh-compact/`（约 7.6 万行）。固定 Lean v4.35.0 与 Mathlib commit `56a00585`，12 核/24GB 内存约 1–2 小时可本地编译并经 Comparator/nanoda 核验（仅用三大标准公理）。仅覆盖黎曼 ζ 与狄利克雷 L-函数（不含 Dedekind/Hecke/自守 L-函数）；**README 明确声明仅通过机器形式校验，尚无数学家通读全证明，亦无配套人类可读论文**。 |
| `lean-comm-rh` | [leanprover-community/riemann-hypothesis](https://github.com/leanprover-community/riemann-hypothesis)（[原始提交冻结镜像 homeowmorphism/riemann-hypothesis-original](https://github.com/homeowmorphism/riemann-hypothesis-original)） | 第三方（Lean 官方社区） | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-11-20 | 2026-12-04 | Apache-2.0 (`main`分支) / 原版未附许可（`original` 分支与镜像仅作验证） | `Challenge.lean`, `src/Statements.lean`, `src/Main.lean`, `comparator.json`, `GUIDE.md`, `CONTENTS.md`, `INDEX.md`, `REFERENCES.md`, `CACHE.md`, `scripts/` | Lean 社区持续清理与可读化主仓：`main` 分支基于 `lsernau/grh-lean` 可读版持续演进，`alpoge` 与 `original` 分支保留 2026-11-20 原始 1,740 万行提交；如需免编译查验原版可用 `riemann-hypothesis-original` 预构建缓存（约 105 GB 磁盘，源码全编译需约 1 TB 临时空间）。已通过 Lean、Comparator、nanoda、con-leche 与 con-ron 多内核校验，但仍属形式校验而非人类数学同行理解与评审。 |
| `ant-flt` | [anthropics/fermats-last-theorem](https://github.com/anthropics/fermats-last-theorem)（[研究博客](https://www.anthropic.com/research/formalizing-fermats-last-theorem)） | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-09-04 | 2026-09-24 | Apache-2.0 | `FinalCheck.lean`, `Theorems/Thm_fermat_last_theorem.lean`, `PROOF-PATH.md`, `verification/comparator/Challenge.lean`, `verification/nanoda/patches/`, `html/` | 归档研究产物，不接受 PR；全量约 1,300 万行 / 60,475 模块编译与 nanoda 核验需高内存与多核算力，生成端据官方披露约耗 60 亿输出 token 且未公开内部权重；终极定理经 Comparator 确认与 Mathlib `FermatLastTheorem` 等价，但中间定理数学含义仍需结合 `PROOF-PATH.md` 人工判断。 |
| `ant-prove2me` | [prove2me/prove2me_workspace](https://github.com/prove2me/prove2me_workspace)（[arXiv:2608.28433](https://arxiv.org/abs/2608.28433)） | 第三方（哥大 Tianyi Peng 团队） | 形式化 | 代码;评测 | 2026-07-04 | 2026-12-04 | 未附 LICENSE | `SKILL.md`, `Definitions/`, `Theorems/`, `Solutions/`, `scripts/`, `references/`, `examples/` | Anthropic 完成 FLT 时采用的开源多智能体协作底座；本身不含模型权重，需自配 LLM API 与 Lean 4 环境，仓库未显式附带开源许可证，商用复用前须确认授权。 |
| `ant-archon-fp` | [frenzymath/Archon-FirstProof-Results](https://github.com/frenzymath/Archon-FirstProof-Results) | 第三方（北大 BICMR FrenzyMath） | 形式化 | 可机检证明脚本 | 2026-03-02 | 2026-03-04 | Apache-2.0 | `FirstProof.lean`, `FirstProof/FirstProof4/`, `FirstProof/FirstProof6/`, `HUMAN_INTERACTION_RECORD.md`, `lean-toolchain`, `lakefile.toml` | 基于 Claude Code 的自主形式化 Agent 产物；公开零 `sorry` Lean 4.28.0 证明（P4 约 8,800 行、P6 约 3,200 行）与交互记录，未公开 Archon 完整源码，形式陈述需对照 First Proof 原题核验。 |
| `numina-lean-agent` | [project-numina/numina-lean-agent](https://github.com/project-numina/numina-lean-agent)（[arXiv:2601.14027](https://arxiv.org/abs/2601.14027)） | 第三方（Project Numina） | 形式化 | 代码;可机检证明脚本;评测 | 2026-01-20 | 2026-07-09 | 未附 LICENSE | `CLAUDE.md`, `NuminaLeanAgent.pdf`, `prompts/`, `skills/`, `scripts/`, `config/`, `leanproblems/`, `example_run.sh` | 基于 Claude Code 构建的开源形式证明智能体（据论文完成全部 12/12 道 Putnam 2025 与 Effective Brascamp–Lieb 不等式论文级形式化）；需自备 Claude API 与 Lean 4 环境，仓库根目录未附开源许可。 |
| `ant-buckmaster-fluid-lean` | [tristanbuckmaster/fluid_lean](https://github.com/tristanbuckmaster/fluid_lean)（独立复核：[FuturePresentLabs/ns-verify](https://github.com/FuturePresentLabs/ns-verify)） | 第三方（NYU + Anthropic 研究员） | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-09-08 | 2026-09-08 | 未附 LICENSE | `euler-blowup/`, `boussinesq-blowup/`, `affinecore/` | Buckmaster（NYU）与 Alpöge（Anthropic）借助内部 Anthropic 模型完成的带光滑外力 3D Euler、Boussinesq 与 IPM 爆破 Lean 4.32.2 源码（约 116.9 MB Lean）；已获 `ns-verify` 独立重编与三公理审计，未附开源许可。 |
| `ant-buckmaster-navier-stokes` | [tristanbuckmaster/navier-stokes](https://github.com/tristanbuckmaster/navier-stokes) | 第三方（Anthropic 研究员 + NYU） | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);评测 | 2026-11-20 | 2026-11-20 | 未附 LICENSE | `paper/finite-time-blow-up-navier-stokes.pdf`, `lean/README.md`, `lean/NOTICE`, `lean/Breakdown/`, `lean/Solution.lean` | 面向无外力 3D NS 爆破的 79 页论文与 Lean 4.33.1 形式化（约 34.2 MB Lean）；**关键边界：128 位 Arb/FLINT 区间算术数值证书与计算验证代码尚未入本仓，且 2026-11-20 最后补丁入仓前未重新完整构建，未附开源许可**。 |
| `ant-sussman-ym-balaban` | [ethanwsussman/Yang--Mills-LLM-experiment](https://github.com/ethanwsussman/Yang--Mills-LLM-experiment) | 第三方（Northwestern + Anthropic 研究员） | 混合 | 可机检证明脚本;自然语言证明文本;代码 | 2026-10-06 | 2026-11-21 | 未附 LICENSE | `YM4 Lean/`, `YM4/`, `YM3/`, `QED3/`, `QCD3/`, `README.md` | **明确标注为施工中/未审校实验仓（Under construction）**：由 Claude 沿 Balaban 纲领探索 QED3/YM3/YM4（约 130.6 MB Lean + 71.7 MB TeX）；README 声明未经审校且 YM4 未完成，不可视为已核验证明，未附开源许可。 |

---

### 3.3 Google DeepMind（8 项：近期 6 项 + 早期里程碑 2 项；已剔除纯自然语言 PDF `gdm-imo-2025-pdf`）

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `gdm-superhuman` | [google-deepmind/superhuman](https://github.com/google-deepmind/superhuman)（[Aletheia arXiv:2602.10177](https://arxiv.org/abs/2602.10177)） | 官方 | 混合 | 题库;形式化题面(含sorry);可机检证明脚本;自然语言证明文本;评测 | 2025-10-30 | 2026-12-03 | Apache-2.0 (代码) / CC-BY-4.0 (数据材料) | `imobench/proofbench_v2.csv`, `imobench/lean_proof_bench_v2.csv`, `imobench/gradingbench.csv`, `imobench/answerbench_v2.csv`, `leap/solutions/`, `aletheia/Aletheia.pdf`, `aletheia/FirstProof/`, `aletheia/Erdos/`, `FutureMath/`, `cohen_lenstra/` | Gemini Deep Think、Aletheia 与 LEAP 模型闭源；仓库内部材料形态分明——`imobench/` 含题库、评分集与 Lean 4.27 形式化题面，`leap/solutions/` 含 Putnam 2025 等可机检 Lean 4 证明（部分研究级 LEAP 定理源码未入仓），`aletheia/` 与 `cohen_lenstra/` 为自然语言证明 TeX/PDF。 |
| `gdm-formal-conjectures` | [google-deepmind/formal-conjectures](https://github.com/google-deepmind/formal-conjectures)（[arXiv:2605.13171](https://arxiv.org/abs/2605.13171)） | 官方 | 形式化 | 形式化题面(含sorry);题库;代码;评测 | 2025-05-12 | 2026-12-04 | Apache-2.0 | `FormalConjectures/ErdosProblems/`, `FormalConjectures/HilbertProblems/`, `FormalConjectures/Millennium/`, `FormalConjectures/Subsets/`, `FormalConjecturesUtil/`, `STATEMENTS.md`, `PROOFS.md` | **主体为形式化题面（含 `sorry`）而非完整证明集**（仅少量引理或简单变体附证明）；含 2,615+ 陈述（1,029+ 尚未公开标准解答的开放猜想，旨在降低数据污染风险），个别陈述可能存在形式化语义偏差，严谨评测应固定 commit 并使用 `Subsets/` 冻结子集。 |
| `gdm-formal-imo` | [google-deepmind/formal-imo](https://github.com/google-deepmind/formal-imo) | 官方 | 形式化 | 形式化题面(含sorry);题库 | 2025-08-02 | 2026-04-23 | Apache-2.0 | `Imo/`, `lakefile.lean`, `lake-manifest.json`, `lean-toolchain` | **纯形式化题面仓库（不含 AlphaProof 证明或权重）**；部分题面改编自 `miniF2F` 与 `mathlib4/Archive` 且在文件头标注来源。 |
| `gdm-alphageometry2` | [google-deepmind/alphageometry2](https://github.com/google-deepmind/alphageometry2) | 官方 | 形式化 | 代码;评测 | 2025-05-08 | 2026-01-08 | Apache-2.0 | `ddar.py`, `elimination.py`, `numericals.py`, `parse.py`, `test.py` | 仅开源升级版符号推理引擎（DDAR）与测试样例，不含辅助点神经网络权重与训练管线。 |
| `gdm-alphageometry` | [google-deepmind/alphageometry](https://github.com/google-deepmind/alphageometry) | 官方 | 形式化 | 代码;题库 | 2023-10-10 | 2026-01-14 | Apache-2.0 | `alphageometry.py`, `dd.py`, `ar.py`, `ddar.py`, `defs.txt`, `rules.txt`, `examples.txt`, `imo_ag_30.txt`, `jgex_ag_231.txt`, `run.sh` | **早期里程碑**；开源符号+神经推理代码、150M 权重下载脚本及几何基准题库，不含 1 亿合成训练数据生成管线。 |
| `gdm-funsearch` | [google-deepmind/funsearch](https://github.com/google-deepmind/funsearch) | 官方 | 混合 | 代码 | 2023-11-23 | 2024-02-05 | Apache-2.0 | `cap_set/`, `admissible_set/`, `corner_free_set/`, `cyclic_graphs/`, `bin_packing/`, `implementation/` | **早期里程碑**；公开演化搜索骨架与可运行验证的 Python 数学构造程序（属程序化构造代码，非证明助手脚本或自然语言证明），需自接 LLM 采样器与安全沙箱。 |
| `gdm-leap-cli` | [billkunghappy/LEAP-CLI](https://github.com/billkunghappy/LEAP-CLI)（[LEAP arXiv:2606.03303](https://arxiv.org/abs/2606.03303)） | 第三方（LEAP 论文一作个人仓） | 形式化 | 代码 | 2026-10-15 | 2026-10-28 | Apache-2.0 | `leap/`, `docs/`, `packaging/`, `tests/`, `pyproject.toml` | 由 DeepMind LEAP 一作 Po-Nien Kung 开源并获 `superhuman/leap/README.md` 官方引荐，支持在 Claude Code / Codex / Antigravity 内运行 AND-OR DAG 形式证明工作流；不含 DeepMind 模型权重。 |
| `gdm-formal-papers` | [google-deepmind/formal-papers](https://github.com/google-deepmind/formal-papers)（年份分仓：[formal-papers-2026](https://github.com/google-deepmind/formal-papers-2026)） | 官方 | 形式化 | 可机检证明脚本;代码;评测 | 2026-12-05 | 2026-12-09 | Apache-2.0 | `PaperLib.lean`, `PaperLib/`, `annotations/`, `formalization.yaml`, `scripts/`, `lakefile.toml` | Google DeepMind 2026-12-05 开源的 AI 生成数学与计算机论文 Lean 4 形式化开放合集与共享库 `PaperLib`（约 2.2 GB Lean + 1.2 MB Python），构建于 Mathlib/TauCeti/cslib 之上；官方明确其策展标准低于 Mathlib，复用定义仍须人工核对。 |

---

### 3.4 其他代表性团队（24 项；已剔除无主体源码的 `firstproof-batches` 与纯权重 `mistral-leanstral`）

> **关于 xAI、腾讯与 Mistral 的源码核查说明（截至 2026-12-07）**：xAI（Grok）未见官方公开数学证明源代码仓；腾讯 HunyuanProver 仍停留在 2024-12 论文与合成数据阶段；Mistral `Leanstral-1.5-119B-A6B` 仅在 Hugging Face 公开模型权重与配置（未公开模型训练/推理/证明源码，仅有一个 SafeVerify 分支 `mistralai/LeanstralSafeVerify`），因此按“必须含公开源代码”门槛予以剔除。

| ID | 机构与项目链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `ds-math-v2` | **DeepSeek** — [DeepSeek-Math-V2](https://github.com/deepseek-ai/DeepSeek-Math-V2) / [HF 权重](https://huggingface.co/deepseek-ai/DeepSeek-Math-V2) | 官方 | 自然语言 | 权重;自然语言证明文本;代码;评测 | 2025-11-27 | 2025-12-01 | Apache-2.0 | `inference/main.py`, `inference/generate.py`, `inference/math_templates.py`, `inference/utils.py`, `inference/run.sh`, `outputs/*.jsonl`, `inputs/` | **实测包含约 44.6KB Python 自验证评测编排源码**（实现 `proof_gen`/`proof_verification`/`proof_refine` 多进程流水线）及 685B Apache-2.0 权重；本地模型推理需多节点 GPU 并依赖 DeepSeek-V3.2-Exp，训练数据与 RL 代码未开源。 |
| `ds-prover-v2` | **DeepSeek** — [DeepSeek-Prover-V2](https://github.com/deepseek-ai/DeepSeek-Prover-V2) / [HF 671B](https://huggingface.co/deepseek-ai/DeepSeek-Prover-V2-671B) / [ProverBench](https://huggingface.co/datasets/deepseek-ai/DeepSeek-ProverBench) | 官方 | 形式化 | 权重;可机检证明脚本;形式化题面(含sorry);题库 | 2025-04-30 | 2025-07-18 | MIT (代码) / DeepSeek Model License (权重) | `DeepSeek_Prover_V2.pdf`, `minif2f-solutions.zip`, `LICENSE-MODEL` | 公开 `minif2f-solutions.zip` 内的 Lean 4 可机检证明源码、HF 上 325 题 `DeepSeek-ProverBench` `.lean` 题面源码及 7B/671B 权重；不含 Python 训练/推理框架源码，miniF2F 88.9% 依赖 Pass@8192 及 Lean 4.9 环境。 |
| `seed-prover` | **ByteDance Seed** — [ByteDance-Seed/Seed-Prover](https://github.com/ByteDance-Seed/Seed-Prover) | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);题库 | 2025-07-16 | 2026-02-13 | Apache-2.0 | `SeedProver/imo2025/`, `SeedProver/MiniF2F.zip`, `SeedProver/miniCTX-v2/`, `SeedProver-1.5/Putnam2025.zip`, `SeedProver-1.5/erdos_1051.lean`, `DeltaProver/` | 模型与 Agent 系统闭源；仓内明确分列 IMO 2025 / Putnam 2025 / Erdős 1051 可机检 Lean 证明、`p1..p5_proof.pdf` 自然语言证明与 `miniCTX-v2/` 形式化题面。 |
| `harmonic-imo2025` | **Harmonic** — [harmonic-ai/IMO2025](https://github.com/harmonic-ai/IMO2025)（[arXiv:2510.01346](https://arxiv.org/abs/2510.01346)） | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);自然语言证明文本 | 2025-07-23 | 2025-07-30 | 未附 LICENSE | `HarmonicLean.lean`, `HarmonicLean/IMO2025P1.lean`, `IMO2025P2.txt`, `IMO2025P3..P5.lean`, `StatementOnly_IMO2025P1..P6.lean` | Aristotle 闭源；P1/P3/P4/P5 为 Lean 4 可机检证明，P2 为几何引擎文本输出（`.txt`），P6 仅有形式化题面（`StatementOnly_IMO2025P6.lean`）；陈述由 Harmonic 人工翻译，仓库无开源许可。 |
| `axiom-putnam2025` | **Axiom Math** — [AxiomMath/Putnam2025](https://github.com/AxiomMath/Putnam2025) | 官方 | 形式化 | 可机检证明脚本;评测 | 2025-12-20 | 2026-01-10 | MIT | `Putnam2025/A1/solution.lean` .. `Putnam2025/B6/solution.lean`, `SafeVerify.lean`, `lakefile.lean`, `lean-toolchain` | AxiomProver 闭源；12 题完整 Lean 4.21.0 可机检证明与用于校验声明一致性与公理约束的 `SafeVerify.lean` 以 MIT 开源，可运行 `lake run verify` 本地复核。 |
| `mathinc-sphere-packing` | **Math Inc (Gauss)** — [math-inc/Sphere-Packing-Lean](https://github.com/math-inc/Sphere-Packing-Lean) | 官方 | 形式化 | 可机检证明脚本 | 2026-02-24 | 2026-04-07 | Apache-2.0 | `SpherePacking.lean`, `SpherePacking/`, `blueprint/`, `check_axioms.lean`, `lakefile.toml` | Fork 自社区项目并由 Gauss 协作推进（整理后约 18 万行 Lean，覆盖 8/24 维球堆积最优性与 24 维周期唯一性）；Gauss 系统闭源，Lean 代码与公理检查脚本开源可编译。 |
| `goedel-prover-v2` | **Goedel-LM (Princeton/Tsinghua)** — [Goedel-LM/Goedel-Prover-V2](https://github.com/Goedel-LM/Goedel-Prover-V2) / [HF 32B](https://huggingface.co/Goedel-LM/Goedel-Prover-V2-32B) | 官方 | 形式化 | 权重;代码;形式化题面(含sorry);题库 | 2025-07-14 | 2025-08-28 | Apache-2.0 (README/HF 声明) | `src/`, `scripts/pipeline.sh`, `lean_compiler/repl_scheduler.py`, `dataset/`, `goedelv2.yml`, `HF:MathOlympiadBench` | 8B/32B 开源权重单机多卡可本地复现（据作者报告 32B 自纠错在 miniF2F 达 90.4%@32），依赖 Lean 4.9；MathOlympiadBench（360 题）为形式化题面基准；GitHub 根目录缺独立 LICENSE 文件。 |
| `longcat-prover` | **Meituan LongCat** — [meituan-longcat/LongCat-Flash-Prover](https://github.com/meituan-longcat/LongCat-Flash-Prover) | 官方 | 形式化 | 权重;代码 | 2026-03-20 | 2026-05-09 | MIT | `LongCat_Flash_Prover_Technical_Report.pdf`, `lean4parser/`, `README.md`, `LICENSE` | 560B MoE 开源权重（MIT）需多机显存部署；据技术报告 miniF2F 97.1%@72、PutnamBench 41.5%@220，未完全公开 HisPO RL 训练数据与管线。 |
| `kimina-prover-server` | **Moonshot AI / Project Numina** — [kimina-lean-server](https://github.com/project-numina/kimina-lean-server) & [Kimina-Prover-Preview](https://github.com/MoonshotAI/Kimina-Prover-Preview) | 官方 | 形式化 | 权重;可机检证明脚本;代码 | 2025-04-14 | 2026-01-11 | MIT (Server) / HF 模型卡许可 | `server/`, `client/`, `Dockerfile`, `compose.yaml`, `minif2f_test_solved.zip`, `kimina_prover_demo/` | `kimina-lean-server` 是社区广泛采用的高并发 Lean 4 验证服务端（Docker 一键启动）；模型权重（72B/7B/1.5B）与 `minif2f_test_solved.zip` 可机检证明包均已公开。 |
| `putnambench` | **UT Austin (Trishul Lab)** — [trishullab/PutnamBench](https://github.com/trishullab/PutnamBench)（[榜单](https://trishullab.github.io/PutnamBench/leaderboard)） | 第三方 | 形式化 | 形式化题面(含sorry);题库;评测 | 2024-04-26 | 2026-11-10 | Apache-2.0 (Lean4/Isabelle) / MIT (Coq) | `lean4/src/`, `lean4/lakefile.lean`, `lean4/check_docstrings.lean`, `isabelle/`, `coq/`, `informal/` | **仅含形式化题面（`sorry` 占位，不含解答）** 与非形式化题面，共 1,724 条（672 道 Lean 4）；榜单禁止公开测试集解答以降低污染风险，评测须指明 commit 及 with/no answer 模式。 |
| `matharena` | **ETH Zurich (SRI)** — [eth-sri/matharena](https://github.com/eth-sri/matharena)（[榜单](https://matharena.ai)） | 第三方 | 混合 | 评测;代码;题库 | 2025-02-12 | 2026-11-09 | MIT | `configs/`, `data/`, `src/`, `leanlean/`, `arxivmath/`, `harness_wrapper/`, `scripts/` | 面向降低数据污染风险的实时竞赛与 ArXivLean 评测框架，代码与配置开源；运行商业模型需自备 API Key，自然语言证明依赖人工评委或校准脚本。 |
| `leandojo` | **Caltech (LeanDojo)** — [lean-dojo/LeanDojo](https://github.com/lean-dojo/LeanDojo) | 第三方 | 形式化 | 代码;题库 | 2023-06-14 | 2026-01-19 | MIT | `src/`, `scripts/`, `tests/`, `lean-toolchain`, `pyproject.toml` | **早期里程碑（维护至 2026）**；程序化交互与 Lean 4 证明轨迹抽取基础设施，大规模仓库抽取耗费较高 CPU 与本地缓存。 |
| `meta-minif2f` | **Meta FAIR** — [facebookresearch/miniF2F](https://github.com/facebookresearch/miniF2F) | 第三方 | 混合 | 形式化题面(含sorry);题库;自然语言证明文本 | 2022-10-20 | 2025-01-05 | MIT | `informal/`, `lean/`, `isabelle/`, `metamath/` | **早期里程碑维护版**；包含形式化题面（多以 `sorry` 占位）并补全非形式化题面与自然语言参考解答，适合自动形式化对照实验。 |
| `axiom-cfsg` | **Axiom Math** — [AxiomMath/CFSG](https://github.com/AxiomMath/CFSG)（[主页](https://cfsg.axiommath.ai/)） | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-10-27 | 2026-12-02 | Apache-2.0 | `CFSG.lean`, `CFSG/`, `Certificates/`, `Comparator/`, `comparator.json`, `formalization.yaml` | 有限单群分类定理（CFSG）零 `sorry` Lean 4 证明（仅用三大标准公理，无 `native_decide`，编译约 24 小时内）；**关键审计边界**：目标陈述 `ClassificationStatement` 依赖 AI 生成的 `TauCeti` 群定义库（含散在单群，导入超 25 万行代码），相关定义尚未经人类专家逐行审核。 |
| `axiom-imo2026` | **Axiom Math** — [AxiomMath/IMO2026](https://github.com/AxiomMath/IMO2026) | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-07-17 | 2026-07-18 | MIT | `IMO2026/Q1..Q6/problem.lean`, `IMO2026/Q1..Q6/solution.lean`, `verify.py`, `formalization.yaml` | AxiomProver 闭源；公开上海 IMO 2026 全部 6 题 Lean 4 形式陈述与证明（自报 42/42，无 IMO 官方认证）；**关键边界**：`problem.lean` 题面亦由 AxiomProver 自动形式化生成，读者须自行核验陈述与赛题语义一致性。 |
| `axiom-stacks-erh` | **Axiom Math** — [AxiomMath/Stacks](https://github.com/AxiomMath/Stacks) & [erh-totally-real](https://github.com/AxiomMath/erh-totally-real) & [axiom-lean-engine](https://github.com/AxiomMath/axiom-lean-engine) | 官方 | 形式化 | 可机检证明脚本;代码 | 2026-11-04 | 2026-12-05 | Apache-2.0 / MIT | `StacksCore/`, `StacksFrontier/`, `erh-totally-real:main.lean,external.lean`, `axiom-lean-engine:axle/` | `Stacks` 形式化 Stacks Project（并衍生 `Mordell` 法尔廷斯定理）；`erh-totally-real` 给出全实域 Dedekind ζ 函数广义黎曼猜想的**条件形式证明**（以 3 项已发表定理作为 `external.lean` 中的 `axiom`，非无条件证明）；`axiom-lean-engine` 开源 MIT 许可 Lean 评测工具。 |
| `tauceti-library` | **Lean FRO & Mathlib Initiative** — [TauCetiProject/TauCeti](https://github.com/TauCetiProject/TauCeti) | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);代码 | 2026-06-02 | 2026-12-07 | Apache-2.0 | `TauCeti.lean`, `TauCeti/`, `AGENTS.md`, `COORDINATION.md`, `formalization.yaml`, `scripts/` | 人类写路线图与评审标准、AI 实现与对抗审查的 Mathlib 下游 Lean 4 库（已为 Axiom CFSG 与 `lean-eval` 提供陈述）；官方明确其不旨在替代人类精编的 Mathlib 知识整理，AI 生成定义仍需使用者按需审计。 |
| `leanfro-comparator-eval` | **Lean FRO** — [leanprover/comparator](https://github.com/leanprover/comparator) & [leanprover/lean-eval](https://github.com/leanprover/lean-eval) | 官方 | 形式化 | 代码;评测;形式化题面(含sorry) | 2025-06-06 | 2026-12-05 | Apache-2.0 | `comparator:Comparator.lean,Main.lean,scripts/`; `lean-eval:LeanEval/,EvalTools/,manifests/,audits/` | Lean FRO 官方沙箱化证明裁决器 `comparator`（被 Anthropic、OpenAI、Palomar、GRH 广泛采用）与官方提交式高难形式化榜单 `lean-eval`（[lean-lang.org/eval](https://lean-lang.org/eval/)）；沙箱运行需 Linux + Landlock/systemd，仅校验形式推导与公理边界。 |
| `mathinc-gauss-suite` | **Math Inc (Gauss)** — [strongpnt](https://github.com/math-inc/strongpnt) & [RiemannHypothesisCurves](https://github.com/math-inc/RiemannHypothesisCurves) & [FrontierMathOpen-Hypergraphs](https://github.com/math-inc/FrontierMathOpen-Hypergraphs) | 官方 | 形式化 | 可机检证明脚本 | 2025-09-05 | 2026-03-14 | Apache-2.0 (Hypergraphs) / 未附 LICENSE (strongpnt & RHCurves) | `StrongPNT/`, `RiemannHypothesisCurves/`, `FrontierMathOpenHypergraphs/`, `blueprint/` | Math Inc Gauss 除球堆积外的三项代表性 Lean 4 形式化产物（强素数定理 ~2.5 万行、有限域超椭圆曲线黎曼猜想 ~4 千行、FrontierMath 超图公开题）；Gauss 代理闭源，`strongpnt` 与 `RiemannHypothesisCurves` 未附 LICENSE。 |
| `seed-bfs-prover-v2` | **ByteDance Seed** — [ByteDance-Seed/BFS-Prover-V2](https://github.com/ByteDance-Seed/BFS-Prover-V2)（[arXiv:2509.06493](https://arxiv.org/abs/2509.06493)） | 官方 | 形式化 | 权重;代码 | 2025-10-08 | 2025-10-10 | Apache-2.0 | `src/`, `setup.py`, `README.md`, `HF:collections/ByteDance-Seed/bfs-prover` | 开源 7B/32B 步级（step-level）Lean 4 证明模型权重与规划器多智能体树搜索代码（据论文配规划器在 miniF2F-test 达 95.08%、ProofNet-test 41.4%）；多阶段专家迭代训练管线未开源。 |
| `moonshot-combibench` | **Moonshot AI** — [MoonshotAI/CombiBench](https://github.com/MoonshotAI/CombiBench) | 官方 | 形式化 | 形式化题面(含sorry);题库;评测 | 2025-04-28 | 2026-06-15 | MIT | `lean/`, `evaluation/`, `docs/`, `test/`, `pyproject.toml` | 专注组合数学的 100 题 Lean 4 形式化题面基准与评测框架（填补传统代数/数论偏向基准的空白）；仅含形式陈述与评测脚本，不含解答集。 |
| `teorth-erdosproblems` | **Terence Tao & Community** — [teorth/erdosproblems](https://github.com/teorth/erdosproblems) & [teorth/analysis](https://github.com/teorth/analysis) | 第三方 | 混合 | 题库;评测;形式化题面(含sorry) | 2025-09-01 | 2026-12-06 | Apache-2.0 | `data/problems.yaml`, `schema/`, `scripts/`, `STATISTICS.md`, `teorth/analysis:Analysis/` | 独立追踪 1,221+ 道 Erdős 问题非形式化状态与 Lean 形式化状态的社区权威结构化元数据仓，并关联陶哲轩 *Analysis I* 的 Lean 4 伴随仓（含大量 `sorry` 练习）；属状态索引与题库。 |
| `internlm-math` | **Shanghai AI Lab (InternLM)** — [InternLM/InternLM-Math](https://github.com/InternLM/InternLM-Math) | 官方 | 形式化 | 权重;题库;形式化题面(含sorry);代码 | 2024-01-22 | 2024-10-23 | Apache-2.0 | `leanworkbook/`, `lean-github/`, `minif2f/`, `agent/`, `examples/` | **早期里程碑**；开源 5.7 万题 Lean-Workbook、2.9 万条 Lean-GitHub 编译定理语料及 InternLM2.5-Step-Prover 7B 权重（被后续多个开源证明器复用）；模型属 2024 代际。 |
| `lean4-agent-skills` | **Cameron Freer / Lean FRO** — [cameronfreer/lean4-skills](https://github.com/cameronfreer/lean4-skills) & [leanprover/skills](https://github.com/leanprover/skills) | 第三方 | 形式化 | 代码 | 2025-10-18 | 2026-11-08 | MIT / Apache-2.0 | `plugins/`, `pyproject.toml`, `INSTALLATION.md`, `leanprover/skills:` | 面向 Claude Code 及主流编码 Agent 的开源 Lean 4 形式证明技能与工作流插件包（被球堆积社区项目与多项形式化工作流直接复用）；不含模型权重。 |

---

## 四、许可协议与可复现边界避坑清单

1. **“证明可复核” ≠ “生成可复现”**：OpenAI（`openai/math`、`ten-proofs`）、Anthropic（`formal-math`、`fermats-last-theorem`）、Google DeepMind（`superhuman` 下的 `aletheia/` 与 `leap/`）、Harmonic（`IMO2025`）、ByteDance（`Seed-Prover`）与 Axiom（`Putnam2025`）的**生成端模型均为闭源或内部版本**。上述仓库提供的可复现性主要是**验证端可复现**（`lake build` / Comparator / SafeVerify / nanoda）。若需**端到端本地复现生成与验证**，建议优先取用 `Goedel-Prover-V2`（8B/32B）、`DeepSeek-Prover-V2`（7B/671B）、`DeepSeek-Math-V2`（685B）、`LongCat-Flash-Prover`（560B MoE）并搭配 `kimina-lean-server`。
2. **明确区分三类“证明材料”的核验成本**：
   - **`可机检证明脚本`**：可由 Lean 4 内核机械校验逻辑推理无误，但仍须人工核查定理陈述是否等价于原数学命题、定义是否隐含退化条件以及所依赖的公理集合。
   - **`自然语言证明文本`**：包括 PDF、TeX、TXT、JSONL 模型输出，未经形式内核检验，可能包含隐蔽跳步或错误（例如 OpenAI `oai-first-proof` 第 2 题在社区审查后已确认为错误），使用时必须经过领域专家或严格评测复核。
   - **`形式化题面(含sorry)`**：仅含命题陈述与 `sorry` 占位（如 `formal-conjectures`、`formal-imo`、`PutnamBench`、`miniF2F`），用于评测或自动形式化基准，不可误作已证明语料直接入库。
3. **开源许可分层与缺省条款**：
   - **高自由度商用友好**：`MIT` / `Apache-2.0`（`openai/math`、`openai/ten-proofs`、`anthropics/formal-math`、`anthropics/fermats-last-theorem`、`google-deepmind/formal-conjectures`、`DeepSeek-Math-V2`、`AxiomMath/Putnam2025`、`LongCat-Flash-Prover`、`kimina-lean-server`、`matharena`）。
   - **强传染或混合条款**：`google-deepmind/superhuman` 代码为 Apache-2.0、数据材料为 CC-BY-4.0；`DeepSeek-Prover-V2` 权重受 `LICENSE-MODEL` 约束。
   - **未附开源许可（谨慎直接再分发）**：`harmonic-ai/IMO2025`、`prove2me/prove2me_workspace`、`plby/lean-proofs`、`project-numina/numina-lean-agent`、`math-inc/strongpnt` 与 `math-inc/RiemannHypothesisCurves` 根目录均未声明开源许可证，默认仅作研究查验与引用。

---

## 五、可直接取用的具体证明材料样本（6 组精选）

以下样本均直接取自各仓库已核验的一手源文件，清晰标注各自属于 **可机检校验脚本**、**形式化题面**、**自然语言证明文本** 还是 **可执行几何输入**。

### 样本 1：Alpöge–Claude 黎曼猜想与狄利克雷 L-函数 GRH 独立挑战声明（形式化题面，Lean 4.35.0）

- **一手来源**：`lsernau/grh-lean` — [`grh/src/Statements.lean`](https://github.com/lsernau/grh-lean/blob/main/grh/src/Statements.lean) 与 [`grh/Challenge.lean`](https://github.com/lsernau/grh-lean/blob/main/grh/Challenge.lean)（与 `leanprover-community/riemann-hypothesis` 根目录同名文件一致，Apache-2.0）
- **用途**：直接审阅 2026-11-20 Alpöge–Claude 证明所确立的 5 个核心定理陈述（其中 `riemannHypothesis` 直接对应 Mathlib 既有定义 `RiemannHypothesis`），供 Comparator 独立核验。

```lean
-- src/Statements.lean (imports Mathlib only)
def RiemannZetaZerosOnLine : Prop :=
  ∀ s : ℂ, riemannZeta s = 0 → (¬∃ n : ℕ, s = -2 * ((n : ℂ) + 1)) → s ≠ 1 → s.re = 1 / 2

def DirichletLNonvanishingRightOfHalf : Prop :=
  ∀ (N : ℕ) [NeZero N] (χ : DirichletCharacter ℂ N) (s : ℂ),
    1 / 2 < s.re → (χ ≠ 1 ∨ s ≠ 1) → DirichletCharacter.LFunction χ s ≠ 0

def DirichletLZerosOnLine : Prop :=
  ∀ (N : ℕ) [NeZero N] (χ : DirichletCharacter ℂ N) (s : ℂ),
    0 < s.re → s.re < 1 → DirichletCharacter.LFunction χ s = 0 → s.re = 1 / 2

-- Challenge.lean (for Comparator against src/Main.lean)
theorem riemannHypothesis : RiemannHypothesis := by sorry
theorem riemannZeta_eq_zero_re : RiemannZetaZerosOnLine := by sorry
theorem LFunction_ne_zero_of_half_lt_re : DirichletLNonvanishingRightOfHalf := by sorry
theorem LFunction_eq_zero_re : DirichletLZerosOnLine := by sorry
```

---

### 样本 2：Anthropic 费马大定理终极公理与 Mathlib 等价校验脚本（可机检校验脚本，Lean 4.33.1）

- **一手来源**：`anthropics/fermats-last-theorem` — [`FinalCheck.lean`](https://github.com/anthropics/fermats-last-theorem/blob/main/FinalCheck.lean)（Apache-2.0）
- **用途**：展示大规模 AI 形式化项目的标准公理约束终检写法（`#guard_msgs` 锁死仅依赖 Lean 三大标准公理，并桥接至 Mathlib `FermatLastTheorem`）。

```lean
import Theorems.Thm_fermat_last_theorem
/-- info: 'fermat_last_theorem' depends on axioms: [propext, Classical.choice, Quot.sound] -/
#guard_msgs in
#print axioms fermat_last_theorem

theorem flt_pinned (n : ℕ) (hn : 3 ≤ n) (a b c : ℕ) (ha : 0 < a) (hb : 0 < b) (hc : 0 < c) :
    a ^ n + b ^ n ≠ c ^ n := fermat_last_theorem n hn a b c ha hb hc
theorem flt_mathlib : FermatLastTheorem :=
  fun n hn a b c ha hb hc =>
    fermat_last_theorem n hn a b c (Nat.pos_of_ne_zero ha) (Nat.pos_of_ne_zero hb) (Nat.pos_of_ne_zero hc)
#print axioms flt_mathlib
```

---

### 样本 3：Anthropic 希尔伯特空间不变子空间问题 Palomar 独立陈述（形式化题面，Lean 4.34.1）

- **一手来源**：`anthropics/formal-math` — [`isp-hilbert-spaces/Statement.lean`](https://github.com/anthropics/formal-math/blob/main/isp-hilbert-spaces/Statement.lean)（对应完整证明位于同目录 [`Solution.lean`](https://github.com/anthropics/formal-math/blob/main/isp-hilbert-spaces/Solution.lean)，Apache-2.0）
- **用途**：展示 Palomar 模板如何将仅依赖 `Mathlib` 的核心数学陈述从证明体中抽离，便于数学家独立审计定义与陈述口径。

```lean
import Mathlib

namespace Statement

abbrev L2 : Type := ↥(lp (fun _ : ℕ => ℂ) 2)

def OnL2 : Prop := ∃ T : L2 →L[ℂ] L2, ∀ M : Submodule ℂ L2,
    IsClosed (M : Set L2) → (∀ x ∈ M, T x ∈ M) → M = ⊥ ∨ M = ⊤

def ISP : Prop := ∀ (H : Type) [NormedAddCommGroup H] [InnerProductSpace ℂ H] [CompleteSpace H]
  [TopologicalSpace.SeparableSpace H], ¬ FiniteDimensional ℂ H → ∀ T : H →L[ℂ] H,
  ∃ M : Submodule ℂ H, IsClosed (M : Set H) ∧ M ≠ ⊥ ∧ M ≠ ⊤ ∧ ∀ x ∈ M, T x ∈ M

end Statement
```

---

### 样本 4：OpenAI Erdős Problem 183（多色三角形拉姆齐数下界）Comparator 挑战文件（形式化题面含 `sorry`，Lean 4.32.0）

- **一手来源**：`openai/ten-proofs` — [`ComparatorChallenges/I_MulticolorTriangleRamsey.lean`](https://github.com/openai/ten-proofs/blob/main/ComparatorChallenges/I_MulticolorTriangleRamsey.lean)（对应完整可机检证明在根目录 [`MulticolorTriangleRamsey.lean`](https://github.com/openai/ten-proofs/blob/main/MulticolorTriangleRamsey.lean)，Apache-2.0）
- **用途**：可直接作为 Lean 4.32.0 形式化定理证明挑战输入，验证证明系统能否填补 `sorry` 并通过 Comparator 校验。

```lean
import Mathlib

namespace ErdosProblems.MulticolourTriangleRamsey

open Filter Finset SimpleGraph
open scoped Topology

def TriangleFree {n k : ℕ}
    (C : SimpleGraph.TopEdgeLabeling (Fin n) (Fin k)) : Prop :=
  ∀ colour : Fin k, (C.labelGraph colour).CliqueFree 3

def ForcesMonochromaticTriangle (n k : ℕ) : Prop :=
  ∀ C : SimpleGraph.TopEdgeLabeling (Fin n) (Fin k), ¬ TriangleFree C

noncomputable def triangleRamseyNumber (k : ℕ) : ℕ :=
  sInf {n : ℕ | ForcesMonochromaticTriangle n k}

theorem erdos_183 :
    Filter.Tendsto
      (fun k : ℕ =>
        (triangleRamseyNumber k : ℝ) ^ ((1 : ℝ) / (k : ℝ)))
      atTop atTop := by
  sorry

end ErdosProblems.MulticolourTriangleRamsey
```

---

### 样本 5：IMO 2025 P1 形式化题面源码与 DeepSeek-Math-V2 自验证编排源码对照

- **形式化题面源码来源**：`harmonic-ai/IMO2025` — [`HarmonicLean/StatementOnly_IMO2025P1.lean`](https://github.com/harmonic-ai/IMO2025/blob/main/HarmonicLean/StatementOnly_IMO2025P1.lean)（对应完整 103 KB 可机检证明见同目录 [`IMO2025P1.lean`](https://github.com/harmonic-ai/IMO2025/blob/main/HarmonicLean/IMO2025P1.lean)）

```lean
theorem main_theorem (n : ℕ) (hn : n ≥ 3) :
  {0, 1, 3} = { k | ∃ lines : Finset (Set (ℝ × ℝ)),
      (∀ line ∈ lines, ∃ a b c, ¬ (a = 0 ∧ b = 0) ∧
        line = { v : ℝ × ℝ | a * v.1 + b * v.2 + c = 0 }) ∧
      lines.card = n ∧
      (∀ a b : ℕ, 0 < a ∧ 0 < b ∧ a + b ≤ n + 1 →
        ∃ (l : Set (ℝ × ℝ)), l ∈ lines ∧ ((a : ℝ), (b : ℝ)) ∈ l) ∧
      ((lines.filter (fun l => ∃ a b c,
        l = { v : ℝ × ℝ | a * v.1 + b * v.2 + c = 0 } ∧
        a ≠ 0 ∧ b ≠ 0 ∧ a ≠ b)).card = k) } := by
  sorry
```

- **自然语言自验证评测源码来源**：`deepseek-ai/DeepSeek-Math-V2` — [`inference/main.py`](https://github.com/deepseek-ai/DeepSeek-Math-V2/blob/main/inference/main.py)（Apache-2.0，多进程证明生成 / 校验 / 精炼编排参数入口）

```python
parser.add_argument("--proof_pool_dirname", required=True,
                    help="directory to maintain a pool of generated proofs for each evaluated problem")
parser.add_argument("--proof_gen_template", type=str, default="proof_generation")
parser.add_argument("--proof_refine_template", type=str, default="proof_refinement")
parser.add_argument("--proof_verification_template", type=str, default="proof_verification")
parser.add_argument("--n_parallel_proof_gen", type=int, default=128)
```

---

### 样本 6：Google DeepMind 双线可直接跑通材料（FormalConjectures 局部可机检证明 + AlphaGeometry 几何样例）

1. **FormalConjectures 中的完整小证明变体（可机检 Lean 4，注意主猜想 `erdos_1` 本身在同文件内为 `sorry` 题面并外链至第三方反证仓库）**  
   - 一手来源：`google-deepmind/formal-conjectures` — [`FormalConjectures/ErdosProblems/1.lean`](https://github.com/google-deepmind/formal-conjectures/blob/main/FormalConjectures/ErdosProblems/1.lean)（Apache-2.0）
   - 片段为可直接编译运行的初等下界证明 `erdos_1.variants.weaker`（$N > \frac{1}{3} \cdot 2^n / n$）：

```lean
abbrev IsSumDistinctSet (A : Finset ℕ) (N : ℕ) : Prop :=
    A ⊆ Finset.Icc 1 N ∧ (fun (⟨S, _⟩ : A.powerset) => S.sum id).Injective

@[category textbook, AMS 5 11]
theorem erdos_1.variants.weaker : ∃ C > (0 : ℝ), ∀ (N : ℕ) (A : Finset ℕ)
    (_ : IsSumDistinctSet A N), N ≠ 0 → C * 2 ^ A.card / A.card < N := by
  refine ⟨1/3, by norm_num, fun N A ⟨hA1, hA2⟩ hN => ?_⟩
  have key : 2 ^ A.card ≤ A.card * N + 1 := by
    rw [← Finset.card_powerset]
    exact (Finset.card_le_card_of_injOn (Finset.sum · id)
      (fun S hS => Finset.mem_range.mpr <| Nat.lt_add_one_of_le <|
        (Finset.sum_le_card_nsmul S id N fun i hi =>
          (Finset.mem_Icc.mp (hA1 (Finset.mem_powerset.mp hS hi))).2).trans
          (Nat.mul_le_mul_right N (Finset.card_le_card (Finset.mem_powerset.mp hS))))
      (fun a ha b hb hab => by
        have := @hA2 ⟨a, ha⟩ ⟨b, hb⟩ hab; simp at this; exact this)).trans_eq
      (Finset.card_range _)
  rcases eq_or_ne A.card 0 with hc | hc
  · simp [hc]; positivity
  · rw [div_lt_iff₀ (Nat.cast_pos.mpr (Nat.pos_of_ne_zero hc))]
    nlinarith [show (2 : ℝ) ^ A.card ≤ ↑A.card * ↑N + 1 from by exact_mod_cast key,
      show (1 : ℝ) ≤ ↑A.card from by exact_mod_cast Nat.pos_of_ne_zero hc,
      show (1 : ℝ) ≤ (N : ℝ) from by exact_mod_cast Nat.pos_of_ne_zero hN]
```

2. **AlphaGeometry 符号几何演绎直接输入样例（可执行几何题面，无需 GPU 即可用 DDAR 验证）**  
   - 一手来源：`google-deepmind/alphageometry` — [`examples.txt`](https://github.com/google-deepmind/alphageometry/blob/main/examples.txt)（Apache-2.0）

```text
orthocenter
a b c = triangle; h = on_tline b a c, on_tline c a b ? perp a h b c
euler
a b c = triangle a b c; h = orthocenter a b c; h1 = foot a b c; h2 = foot b c a; h3 = foot c a b; g1 g2 g3 g = centroid g1 g2 g3 g a b c; o = circle a b c ? coll h g o
```

---

## 六、常见取用场景建议路由

- **构建 Lean 4 形式化自动证明与审计流水线**：首选 `ant-formal-math`（Palomar + Comparator 分层结构）+ `axiom-putnam2025`（`SafeVerify.lean`）+ `kimina-lean-server`（高并发验证服务）+ `gdm-formal-conjectures`（开放猜想形式化题面基准）。
- **本地单机或中小算力端到端复现形式证明生成与验证**：首选 `Goedel-Prover-V2`（8B/32B）与 `DeepSeek-Prover-V2-7B` 跑 `PutnamBench` / `DeepSeek-ProverBench` / `MathOlympiadBench`。
- **研究自然语言长证明与自验证（Generator–Verifier–Reviser）**：首选 `DeepSeek-Math-V2`（开源 Python 编排源码 + 权重 + `outputs/*.jsonl`）+ `google-deepmind/superhuman`（`IMO-ProofBench` / `IMO-GradingBench` / `leap/solutions/`）+ `openai/prm800k`（早期步骤级过程监督语料与 Python 评分代码）。

---

## 七、按“必须含公开源代码”口径剔除的 5 项记录

为保证清单中每一项均直接提供可检索/可运行/可编译的公开源代码，本轮从原 49 条中剔除以下 5 项：

| 原 ID | 项目名称 | 剔除原因（一手核验依据） |
|---|---|---|
| `oai-first-proof` | OpenAI First Proof Submissions | 纯自然语言官网公告与静态 PDF（`oai_first_proof.pdf`），无公开源代码仓库。 |
| `oai-imo-2025` | `aw31/openai-imo-2025-proofs` | 仓库仅含 `README.md` 与 `problem_1..5.txt` 纯自然语言文本，无任何源码文件。 |
| `gdm-imo-2025-pdf` | Gemini Deep Think IMO 2025 Solutions | 纯自然语言静态 PDF 附件（`IMO_2025.pdf`），无公开源代码。 |
| `firstproof-batches` | `1stproof/batch-1` & `batch-3` | 主体为自然语言研究级题面（TeX）、人类与模型自然语言解答（PDF/TeX）、评审意见与原始运行日志归档（`batch-1` 为纯 TeX/PDF，`batch-3` 所含代码为第三方参赛提交/原始日志且不授权），非公开证明源代码项目。 |
| `mistral-leanstral` | `mistralai/Leanstral-1.5-119B-A6B` | 仅在 Hugging Face 公开模型权重与配置（safetensors/config），未公开 Leanstral 模型训练/推理/证明引擎源代码仓库（托管 API 亦已下线）。 |
