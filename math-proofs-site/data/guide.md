# 前沿实验室数学证明原材料包（2021–2026，近期优先）

> **本次查阅日（`accessed_date_cst`）**：2026-12-04（UTC+8，以下所有日期均已统一换算为东八区日期）  
> **日期口径说明**：本报告与 `sources.csv` 严格区分三个时间字段——**发布/建仓日（`published_date`）**指 GitHub 仓库创建日或官方首次发布日；**最新提交/更新日（`latest_commit_date`）**指 GitHub 仓库最近一次推送日（无 Git 仓库的静态发布件明确标注“不适用”及官方修订说明）；**本次查阅日（`accessed_date_cst`）**统一为 `2026-12-04`，表示本次实际核验链接与目录结构的日期。  
> **覆盖范围**：共逐项核验 **32** 项一手公开原材料（2025–2026 近期条目 **25** 项 + 2021–2024 早期里程碑公开代码/语料 **7** 项），覆盖 **OpenAI（7）**、**Anthropic / Claude（4）**、**Google DeepMind（7）** 及 **其他代表性团队（14）**。  
> **配套交付**：机器可读索引见 [`data/sources.csv`](./data/sources.csv)（与本文条目 ID、三类日期、分类、路径及许可完全同步）。

---

## 一、筛选维度与材料分类口径

为避免将纯自然语言证明 PDF/文本、仅含 `sorry` 占位的形式化题面以及真正可由证明助手内核校验的形式证明混为一谈，本原材料包采用四个正交维度与 **7 项互斥语义的材料类型标签**：

| 维度 | 取值枚举与定义 | 统计分布（共 32 项） |
|---|---|---|
| **所属机构分组 (`org_group`)** | `OpenAI` / `Anthropic / Claude` / `Google DeepMind` / `其他代表性团队` | 7 / 4 / 7 / 14 |
| **来源属性 (`source_type`)** | `官方` / `第三方` | 25 / 7 |
| **表达模态 (`modality`)** | `形式化` / `自然语言` / `混合` | 18 / 7 / 7 |
| **时期分组 (`era`)** | `2025-2026近期` / `早期里程碑(2021-2024)` | 25 / 7 |
| **材料类型 (`artifact_types`，可多选)** | `可机检证明脚本`（Lean 4 等可机检完整证明）/ `自然语言证明文本`（PDF/TeX/TXT/JSONL 证明与模型输出）/ `形式化题面(含sorry)`（仅含陈述与 `sorry` 占位，不含完整证明集）/ `题库`（题目与标注语料）/ `代码`（求解器、Agent 底座、验证服务、Python 构造程序）/ `权重`（可下载模型参数）/ `评测`（评测框架、评分集、Comparator/SafeVerify 核验配置） | 评测 15、题库 15、形式化题面(含sorry) 13、代码 13、可机检证明脚本 12、自然语言证明文本 11、权重 5 |

### 2025–2026 关键观察（基于一手公开产物）

1. **竞赛与研究级证明两条路线并行演化**：2025 年 7 月 IMO 2025 期间，Google DeepMind（Gemini Deep Think，经 IMO 官方协调员评分 35/42）与 OpenAI（实验模型，由 3 位前 IMO 奖牌得主评分 35/42）公开了纯自然语言证明文本；Harmonic（Aristotle，5/6）与 ByteDance（Seed-Prover，赛中 4/6、赛后 5/6）公开了 Lean 4 形式化证明脚本。进入 2026 年，OpenAI（`openai/ten-proofs`、`openai/math`）、Anthropic（`anthropics/fermats-last-theorem`、`anthropics/formal-math`）与 Google DeepMind（`google-deepmind/superhuman` 下的 `aletheia/` 与 `leap/`、`formal-conjectures`）进一步公开了研究级定理与开放猜想相关材料。
2. **形式化核验的边界日益清晰**：随着多智能体系统（如 Prove2Me、LEAP、Archon）产出数万至上千万行 Lean 4 代码，社区开始采用 **Palomar 模板 + Lean FRO Comparator + 独立 Rust 内核 nanoda + `formalization.yaml`** 来分离陈述与证明。需要明确的是：**形式内核能机械验证“从给定前提与公理到形式化定理”的逻辑推导，但无法自动保证形式化陈述忠实于原自然语言命题，也无法自动排除定义中的退化或偷换条件**；此外，大型项目的 Mathlib 依赖与外部核验工具链本身构成可信计算基，关键定义与陈述仍须由数学家结合 `Statement.lean`、`Challenge.lean` 与 `DEVIATIONS.md` 审慎审查。
3. **开源权重与本地验证底座逐步完善**：自然语言侧有 `DeepSeek-Math-V2`（685B，Apache-2.0，附 IMO 2025 / Putnam 2024 原始输出）；形式化侧有 `Goedel-Prover-V2`（8B/32B，单机友好）、`DeepSeek-Prover-V2`（7B/671B）、`LongCat-Flash-Prover`（560B MoE，MIT）与 `kimina-lean-server`（Docker 化并发 Lean 4 验证服务）。

---

## 二、最值得先取用的 8 项核心原材料（Quick-Start 清单）

| 优先级 | ID | 机构 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可 | 推荐首取理由 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `ant-formal-math` | Anthropic | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);评测 | 2026-08-07 | 2026-12-03 | Apache-2.0 | 6 个独立 Lake 前沿研究项目（含 12 月新并入的 `isp-hilbert-spaces/`），每项均将论文、`Statement.lean`、`Challenge.lean`、`Solution.lean` 与 `comparator.json` 清晰分层，便于分模块编译与陈述审计。 |
| 2 | `oai-ten-proofs` | OpenAI | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-08-06 | 2026-08-06 | Apache-2.0 | 10 项数学/TCS 前沿定理的 Lean 4.32.0 可机检证明证书（含 Erdős 146/180/183）及独立 `ComparatorChallenges/` 挑战题面，可按单模块构建复核。 |
| 3 | `oai-math` | OpenAI | 官方 | 混合 | 自然语言证明文本;可机检证明脚本;形式化题面(含sorry);评测 | 2026-10-07 | 2026-11-25 | Apache-2.0 | 当前公开体量较大的研究级数学原始语料（730 篇手稿 / 375 家族，约 42% 顶层结果附 Lean 4 可机检证明与 10 份推理摘要）。 |
| 4 | `gdm-superhuman` | Google DeepMind | 官方 | 混合 | 题库;形式化题面(含sorry);可机检证明脚本;自然语言证明文本;评测 | 2025-10-30 | 2026-12-03 | Apache-2.0 / CC-BY-4.0 | 同时汇总 **IMO-Bench**（题库、评分集与 Lean 4.27 形式化题面）、**LEAP** 可机检 Lean 4 证明（`leap/solutions/`）及 **Aletheia** 自然语言研究证明（`aletheia/`）。 |
| 5 | `gdm-formal-conjectures` | Google DeepMind | 官方 | 形式化 | 形式化题面(含sorry);题库;代码;评测 | 2025-05-12 | 2026-12-04 | Apache-2.0 | 持续高频维护的 2,615+ 条 Lean 4 形式化陈述库（含 1,029+ 条尚未公开标准解答的开放猜想与冻结评测子集，有助于降低评测污染风险）。 |
| 6 | `ant-flt` | Anthropic | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-09-04 | 2026-09-24 | Apache-2.0 | Anthropic 公布的费马大定理端到端 Lean 4.33.1 可机检证明（约 1,300 万行 / 29,500 中间定理），经 Lean 内核、Comparator 与 nanoda 三重校验，适合研究大规模形式工程。 |
| 7 | `ds-math-v2` | DeepSeek | 官方 | 自然语言 | 权重;自然语言证明文本;代码;评测 | 2025-11-27 | 2025-12-01 | Apache-2.0 | 同时开源 685B Apache-2.0 权重与 IMO 2025 / CMO 2024 / Putnam 2024 / IMO-ProofBench 全量自然语言 `outputs/*.jsonl` 的代表性自验证定理证明项目。 |
| 8 | `axiom-putnam2025` | Axiom Math | 官方 | 形式化 | 可机检证明脚本;评测 | 2025-12-20 | 2026-01-10 | MIT | Putnam 2025 全部 12 题（A1–B6）Lean 4.21.0 可机检证明 + `SafeVerify.lean` 校验器，一行 `lake run verify` 即可核验，MIT 许可易于复用。 |

---

## 三、分机构逐项核验清单（本次查阅日统一为 `2026-12-04 UTC+8`）

### 3.1 OpenAI（7 项：近期 4 项 + 早期里程碑 3 项）

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `oai-math` | [openai/math](https://github.com/openai/math) | 官方 | 混合 | 自然语言证明文本;可机检证明脚本;形式化题面(含sorry);评测 | 2026-10-07 | 2026-11-25 | Apache-2.0 | `CONTENTS.md`, `overview.pdf`, `preprints/`, `reasoning_traces/`, `lean/OAI.lean`, `lean/OAI/`, `lean/formalization.yaml`, `lean/ComparatorChallenges/` | 生成模型为内部未公开模型（平均每题约 3 小时思考算力），无法复现生成过程；约 42% 顶层结果含 Lean 4 可机检证明与 Comparator 挑战题面，其余约 58% 为未形式化自然语言手稿，官方明确界定为原始研究数据，可能含错。 |
| `oai-ten-proofs` | [openai/ten-proofs](https://github.com/openai/ten-proofs)（[官方博客](https://openai.com/index/ten-advances-in-mathematics/) / [论文 PDF](https://cdn.openai.com/pdf/ten-proofs-oai.pdf)） | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);评测 | 2026-08-06 | 2026-08-06 | Apache-2.0 | `All.lean`, `SpherePacking.lean`, `MetricCodes.lean`, `NonSoficGroup.lean`, `ConnesRigidity.lean`, `Permanent.lean`, `QuantumParallelRepetition.lean`, `GapCVP.lean`, `EhrhartVolumeInequality.lean`, `MulticolorTriangleRamsey.lean`, `CompactnessAndDegeneracy.lean`, `ComparatorChallenges/` | 闭源模型生成；固定 Lean 4.32.0 + Mathlib，可按锁定工具链执行 `lake build` 与 Comparator 校验，但单文件 125KB–5.3MB 编译耗内存，且须人工审计 `ComparatorChallenges/` 陈述与论文语义一致性。 |
| `oai-first-proof` | [OpenAI First Proof Submissions](https://openai.com/index/first-proof-submissions/)（[完整 PDF](https://cdn.openai.com/pdf/26177a73-3b75-4828-8c91-e8f1cf27aaa0/oai_first_proof.pdf)） | 官方 | 自然语言 | 自然语言证明文本 | 2026-02-14 | 不适用（2026-02-20 官方页修订） | 未声明开源许可 | `oai_first_proof.pdf`（10 题自然语言证明尝试 + Appendix A/B 提示策略） | **纯自然语言 PDF（非可机检脚本）**；内部未发布模型在有限人工引导与 ChatGPT 交互下冲刺产出，非严格受控评测；OpenAI 已据此社区反馈修正 P2 为错误，其余依赖数学家人工评审。 |
| `oai-imo-2025` | [aw31/openai-imo-2025-proofs](https://github.com/aw31/openai-imo-2025-proofs) | 官方（研究员发布） | 自然语言 | 自然语言证明文本 | 2025-07-18 | 2025-07-18 | 未附 LICENSE | `README.md`, `problem_1.txt` .. `problem_5.txt` | **纯自然语言文本输出**；由研究员 Alexander Wei 个人仓发布，未公开权重与推理框架，无形式化脚本；由 3 位前 IMO 奖牌得主评分 35/42（非 IMO 官方认证），P6 未解，无显式开源许可。 |
| `oai-prm800k` | [openai/prm800k](https://github.com/openai/prm800k) | 官方 | 自然语言 | 题库;评测;代码 | 2023-04-14 | 2023-06-02 | MIT | `prm800k/data/`, `prm800k/grading/`, `setup.py` | **早期里程碑（已归档）**；80 万条 MATH 步骤级人工标注与评测脚本可直接用于训练或评测自然语言步骤验证器，不含 GPT-4 / PRM 权重。 |
| `oai-minif2f` | [openai/miniF2F](https://github.com/openai/miniF2F)（[arXiv:2109.00110](https://arxiv.org/abs/2109.00110)） | 官方 | 形式化 | 形式化题面(含sorry);题库;评测 | 2021-05-04 | 2023-08-16 | Apache-2.0 (Lean/Isabelle) / MIT (Metamath) / FreeBSD (HOL Light) | `lean/src/valid.lean`, `lean/src/test.lean`, `isabelle/`, `metamath/`, `hollight/`, `leanpkg.toml` | **早期里程碑（已归档）**；主体为形式化题面（多以 `sorry` 占位，仅附少量示例证明），Lean 部分停留在 Lean 3，且测试集在 2026 年前沿系统已接近饱和，部分题面存在已知瑕疵。 |
| `oai-gsm8k` | [openai/grade-school-math](https://github.com/openai/grade-school-math) | 官方 | 自然语言 | 题库;代码 | 2021-10-21 | 2024-01-21 | MIT | `grade_school_math/data/`, `grade_school_math/calculator.py`, `grade_school_math/train.py` | **早期里程碑（已归档）**；8.5K 小学算术应用题与验证器基线代码，属算术多步推理而非高等定理证明，现已饱和。 |

---

### 3.2 Anthropic / Claude（4 项：官方 2 项 + 第三方 Claude 生态 2 项）

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `ant-formal-math` | [anthropics/formal-math](https://github.com/anthropics/formal-math) | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);评测 | 2026-08-07 | 2026-12-03 | Apache-2.0 | `zeta23/`, `3sum-apsp/`, `eth/`, `vp-vnp/`, `lattices/`, `isp-hilbert-spaces/`（各子目录含 `Statement.lean`, `Challenge.lean`, `Solution.lean`, `comparator.json`, `paper.pdf`/`paper.tex`, `DEVIATIONS.md`） | 各子目录锁定 Lean 4.33–4.34 工具链，可按锁定配置在本地用 Lean 内核、Comparator 与 nanoda 复现编译与核验；生成端为内部 Claude 管线不可复现，`lattices/` 暂未提交 Palomar；复杂性与分析类命题须人工审计 `Statement.lean` 与 `DEVIATIONS.md` 口径。 |
| `ant-flt` | [anthropics/fermats-last-theorem](https://github.com/anthropics/fermats-last-theorem)（[研究博客](https://www.anthropic.com/research/formalizing-fermats-last-theorem)） | 官方 | 形式化 | 可机检证明脚本;评测 | 2026-09-04 | 2026-09-24 | Apache-2.0 | `FinalCheck.lean`, `Theorems/Thm_fermat_last_theorem.lean`, `PROOF-PATH.md`, `verification/comparator/Challenge.lean`, `verification/nanoda/patches/`, `html/` | 归档研究产物，不接受 PR；全量约 1,300 万行 / 60,475 模块编译与 nanoda 核验需高内存与多核算力，生成端据官方披露约耗 60 亿输出 token 且未公开内部权重；终极定理经 Comparator 确认与 Mathlib `FermatLastTheorem` 等价，但中间定理数学含义仍需结合 `PROOF-PATH.md` 人工判断。 |
| `ant-prove2me` | [prove2me/prove2me_workspace](https://github.com/prove2me/prove2me_workspace)（[arXiv:2608.28433](https://arxiv.org/abs/2608.28433)） | 第三方（哥大 Tianyi Peng 团队） | 形式化 | 代码;评测 | 2026-07-04 | 2026-12-04 | 未附 LICENSE | `SKILL.md`, `Definitions/`, `Theorems/`, `Solutions/`, `scripts/`, `references/`, `examples/` | Anthropic 完成 FLT 时采用的开源多智能体协作底座；本身不含模型权重，需自配 LLM API 与 Lean 4 环境，仓库未显式附带开源许可证，商用复用前须确认授权。 |
| `ant-archon-fp` | [frenzymath/Archon-FirstProof-Results](https://github.com/frenzymath/Archon-FirstProof-Results) | 第三方（北大 BICMR FrenzyMath） | 形式化 | 可机检证明脚本 | 2026-03-02 | 2026-03-04 | Apache-2.0 | `FirstProof.lean`, `FirstProof/FirstProof4/`, `FirstProof/FirstProof6/`, `HUMAN_INTERACTION_RECORD.md`, `lean-toolchain`, `lakefile.toml` | 基于 Claude Code 的自主形式化 Agent 产物；公开零 `sorry` Lean 4.28.0 证明（P4 约 8,800 行、P6 约 3,200 行）与交互记录，未公开 Archon 完整源码，形式陈述需对照 First Proof 原题核验。 |

---

### 3.3 Google DeepMind（7 项：近期 5 项 + 早期里程碑 2 项）

| ID | 名称与一手链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `gdm-superhuman` | [google-deepmind/superhuman](https://github.com/google-deepmind/superhuman)（[Aletheia arXiv:2602.10177](https://arxiv.org/abs/2602.10177)） | 官方 | 混合 | 题库;形式化题面(含sorry);可机检证明脚本;自然语言证明文本;评测 | 2025-10-30 | 2026-12-03 | Apache-2.0 (代码) / CC-BY-4.0 (数据材料) | `imobench/proofbench_v2.csv`, `imobench/lean_proof_bench_v2.csv`, `imobench/gradingbench.csv`, `imobench/answerbench_v2.csv`, `leap/solutions/`, `aletheia/Aletheia.pdf`, `aletheia/FirstProof/`, `aletheia/Erdos/`, `FutureMath/`, `cohen_lenstra/` | Gemini Deep Think、Aletheia 与 LEAP 模型闭源；仓库内部材料形态分明——`imobench/` 含题库、评分集与 Lean 4.27 形式化题面，`leap/solutions/` 含 Putnam 2025 等可机检 Lean 4 证明（部分研究级 LEAP 定理源码未入仓），`aletheia/` 与 `cohen_lenstra/` 为自然语言证明 TeX/PDF。 |
| `gdm-formal-conjectures` | [google-deepmind/formal-conjectures](https://github.com/google-deepmind/formal-conjectures)（[arXiv:2605.13171](https://arxiv.org/abs/2605.13171)） | 官方 | 形式化 | 形式化题面(含sorry);题库;代码;评测 | 2025-05-12 | 2026-12-04 | Apache-2.0 | `FormalConjectures/ErdosProblems/`, `FormalConjectures/HilbertProblems/`, `FormalConjectures/Millennium/`, `FormalConjectures/Subsets/`, `FormalConjecturesUtil/`, `STATEMENTS.md`, `PROOFS.md` | **主体为形式化题面（含 `sorry`）而非完整证明集**（仅少量引理或简单变体附证明）；含 2,615+ 陈述（1,029+ 尚未公开标准解答的开放猜想，旨在降低数据污染风险），个别陈述可能存在形式化语义偏差，严谨评测应固定 commit 并使用 `Subsets/` 冻结子集。 |
| `gdm-formal-imo` | [google-deepmind/formal-imo](https://github.com/google-deepmind/formal-imo) | 官方 | 形式化 | 形式化题面(含sorry);题库 | 2025-08-02 | 2026-04-23 | Apache-2.0 | `Imo/`, `lakefile.lean`, `lake-manifest.json`, `lean-toolchain` | **纯形式化题面仓库（不含 AlphaProof 证明或权重）**；部分题面改编自 `miniF2F` 与 `mathlib4/Archive` 且在文件头标注来源。 |
| `gdm-imo-2025-pdf` | [Gemini Deep Think IMO 2025 Solutions PDF](https://storage.googleapis.com/deepmind-media/gemini/IMO_2025.pdf)（[官方博客](https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/)） | 官方 | 自然语言 | 自然语言证明文本 | 2025-07-21 | 不适用（静态PDF） | 未声明开源许可 | `IMO_2025.pdf`（P1–P5 完整自然语言解答） | **纯自然语言 PDF（非可机检脚本）**；获 IMO 官方协调员评分认证 35/42 金牌，但官方明确说明认证仅针对提交解答本身而不涵盖底层系统；P6 未解。 |
| `gdm-alphageometry2` | [google-deepmind/alphageometry2](https://github.com/google-deepmind/alphageometry2) | 官方 | 形式化 | 代码;评测 | 2025-05-08 | 2026-01-08 | Apache-2.0 | `ddar.py`, `elimination.py`, `numericals.py`, `parse.py`, `test.py` | 仅开源升级版符号推理引擎（DDAR）与测试样例，不含辅助点神经网络权重与训练管线。 |
| `gdm-alphageometry` | [google-deepmind/alphageometry](https://github.com/google-deepmind/alphageometry) | 官方 | 形式化 | 代码;题库 | 2023-10-10 | 2026-01-14 | Apache-2.0 | `alphageometry.py`, `dd.py`, `ar.py`, `ddar.py`, `defs.txt`, `rules.txt`, `examples.txt`, `imo_ag_30.txt`, `jgex_ag_231.txt`, `run.sh` | **早期里程碑**；开源符号+神经推理代码、150M 权重下载脚本及几何基准题库，不含 1 亿合成训练数据生成管线。 |
| `gdm-funsearch` | [google-deepmind/funsearch](https://github.com/google-deepmind/funsearch) | 官方 | 混合 | 代码 | 2023-11-23 | 2024-02-05 | Apache-2.0 | `cap_set/`, `admissible_set/`, `corner_free_set/`, `cyclic_graphs/`, `bin_packing/`, `implementation/` | **早期里程碑**；公开演化搜索骨架与可运行验证的 Python 数学构造程序（属程序化构造代码，非证明助手脚本或自然语言证明），需自接 LLM 采样器与安全沙箱。 |

---

### 3.4 其他代表性团队（14 项）

| ID | 机构与项目链接 | 官方/第三方 | 模态 | 材料类型 | 发布/建仓日 | 最新提交/更新日 (UTC+8) | 许可协议 | 关键文件路径 | 可复现边界与注意事项 |
|---|---|---|---|---|---|---|---|---|---|
| `ds-math-v2` | **DeepSeek** — [DeepSeek-Math-V2](https://github.com/deepseek-ai/DeepSeek-Math-V2) / [HF 权重](https://huggingface.co/deepseek-ai/DeepSeek-Math-V2) | 官方 | 自然语言 | 权重;自然语言证明文本;代码;评测 | 2025-11-27 | 2025-12-01 | Apache-2.0 | `DeepSeekMath_V2.pdf`, `outputs/IMO2025.jsonl`, `outputs/CMO2024.jsonl`, `outputs/Putnam2024.jsonl`, `outputs/IMO-ProofBench-*.jsonl`, `inputs/`, `inference/` | 685B 权重 Apache-2.0 开源，本地推理需多节点 GPU（基于 DeepSeek-V3.2-Exp）；`outputs/*.jsonl` 为自然语言模型证明文本输出（未经形式内核校验），训练数据与 RL 代码未开源。 |
| `ds-prover-v2` | **DeepSeek** — [DeepSeek-Prover-V2](https://github.com/deepseek-ai/DeepSeek-Prover-V2) / [HF 671B](https://huggingface.co/deepseek-ai/DeepSeek-Prover-V2-671B) / [ProverBench](https://huggingface.co/datasets/deepseek-ai/DeepSeek-ProverBench) | 官方 | 形式化 | 权重;可机检证明脚本;形式化题面(含sorry);题库 | 2025-04-30 | 2025-07-18 | MIT (代码) / DeepSeek Model License (权重) | `DeepSeek_Prover_V2.pdf`, `minif2f-solutions.zip`, `LICENSE-MODEL` | 7B 单卡可跑、671B 需多机；`minif2f-solutions.zip` 为 Lean 4 可机检证明归档，ProverBench（325 题）为形式化题面基准；miniF2F 88.9% 依赖 Pass@8192 及 Lean 4.9 环境。 |
| `seed-prover` | **ByteDance Seed** — [ByteDance-Seed/Seed-Prover](https://github.com/ByteDance-Seed/Seed-Prover) | 官方 | 混合 | 可机检证明脚本;自然语言证明文本;形式化题面(含sorry);题库 | 2025-07-16 | 2026-02-13 | Apache-2.0 | `SeedProver/imo2025/`, `SeedProver/MiniF2F.zip`, `SeedProver/miniCTX-v2/`, `SeedProver-1.5/Putnam2025.zip`, `SeedProver-1.5/erdos_1051.lean`, `DeltaProver/` | 模型与 Agent 系统闭源；仓内明确分列 IMO 2025 / Putnam 2025 / Erdős 1051 可机检 Lean 证明、`p1..p5_proof.pdf` 自然语言证明与 `miniCTX-v2/` 形式化题面。 |
| `harmonic-imo2025` | **Harmonic** — [harmonic-ai/IMO2025](https://github.com/harmonic-ai/IMO2025)（[arXiv:2510.01346](https://arxiv.org/abs/2510.01346)） | 官方 | 形式化 | 可机检证明脚本;形式化题面(含sorry);自然语言证明文本 | 2025-07-23 | 2025-07-30 | 未附 LICENSE | `HarmonicLean.lean`, `HarmonicLean/IMO2025P1.lean`, `IMO2025P2.txt`, `IMO2025P3..P5.lean`, `StatementOnly_IMO2025P1..P6.lean` | Aristotle 闭源；P1/P3/P4/P5 为 Lean 4 可机检证明，P2 为几何引擎文本输出（`.txt`），P6 仅有形式化题面（`StatementOnly_IMO2025P6.lean`）；陈述由 Harmonic 人工翻译，仓库无开源许可。 |
| `axiom-putnam2025` | **Axiom Math** — [AxiomMath/Putnam2025](https://github.com/AxiomMath/Putnam2025) | 官方 | 形式化 | 可机检证明脚本;评测 | 2025-12-20 | 2026-01-10 | MIT | `Putnam2025/A1/solution.lean` .. `Putnam2025/B6/solution.lean`, `SafeVerify.lean`, `lakefile.lean`, `lean-toolchain` | AxiomProver 闭源；12 题完整 Lean 4.21.0 可机检证明与用于校验声明一致性与公理约束的 `SafeVerify.lean` 以 MIT 开源，可运行 `lake run verify` 本地复核。 |
| `mathinc-sphere-packing` | **Math Inc (Gauss)** — [math-inc/Sphere-Packing-Lean](https://github.com/math-inc/Sphere-Packing-Lean) | 官方 | 形式化 | 可机检证明脚本 | 2026-02-24 | 2026-04-07 | Apache-2.0 | `SpherePacking.lean`, `SpherePacking/`, `blueprint/`, `check_axioms.lean`, `lakefile.toml` | Fork 自社区项目并由 Gauss 协作推进（整理后约 18 万行 Lean，覆盖 8/24 维球堆积最优性与 24 维周期唯一性）；Gauss 系统闭源，Lean 代码与公理检查脚本开源可编译。 |
| `goedel-prover-v2` | **Goedel-LM (Princeton/Tsinghua)** — [Goedel-LM/Goedel-Prover-V2](https://github.com/Goedel-LM/Goedel-Prover-V2) / [HF 32B](https://huggingface.co/Goedel-LM/Goedel-Prover-V2-32B) | 官方 | 形式化 | 权重;代码;形式化题面(含sorry);题库 | 2025-07-14 | 2025-08-28 | Apache-2.0 (README/HF 声明) | `src/`, `scripts/pipeline.sh`, `lean_compiler/repl_scheduler.py`, `dataset/`, `goedelv2.yml`, `HF:MathOlympiadBench` | 8B/32B 开源权重单机多卡可本地复现（据作者报告 32B 自纠错在 miniF2F 达 90.4%@32），依赖 Lean 4.9；MathOlympiadBench（360 题）为形式化题面基准；GitHub 根目录缺独立 LICENSE 文件。 |
| `longcat-prover` | **Meituan LongCat** — [meituan-longcat/LongCat-Flash-Prover](https://github.com/meituan-longcat/LongCat-Flash-Prover) | 官方 | 形式化 | 权重;代码 | 2026-03-20 | 2026-05-09 | MIT | `LongCat_Flash_Prover_Technical_Report.pdf`, `lean4parser/`, `README.md`, `LICENSE` | 560B MoE 开源权重（MIT）需多机显存部署；据技术报告 miniF2F 97.1%@72、PutnamBench 41.5%@220，未完全公开 HisPO RL 训练数据与管线。 |
| `kimina-prover-server` | **Moonshot AI / Project Numina** — [kimina-lean-server](https://github.com/project-numina/kimina-lean-server) & [Kimina-Prover-Preview](https://github.com/MoonshotAI/Kimina-Prover-Preview) | 官方 | 形式化 | 权重;可机检证明脚本;代码 | 2025-04-14 | 2026-01-11 | MIT (Server) / HF 模型卡许可 | `server/`, `client/`, `Dockerfile`, `compose.yaml`, `minif2f_test_solved.zip`, `kimina_prover_demo/` | `kimina-lean-server` 是社区广泛采用的高并发 Lean 4 验证服务端（Docker 一键启动）；模型权重（72B/7B/1.5B）与 `minif2f_test_solved.zip` 可机检证明包均已公开。 |
| `firstproof-batches` | **First Proof Consortium** — [1stproof/batch-3](https://github.com/1stproof/batch-3) & [1stproof/batch-1](https://github.com/1stproof/batch-1) | 第三方 | 自然语言 | 题库;自然语言证明文本;评测 | 2026-02-05 | 2026-10-15 | AGPL-3.0 (代码) / DATA-LICENSE & LICENSE-DOCS | `batch-1: First_Proof.tex, author-solutions/, FirstProof-GPT5.2Pro-answers/, FirstProof-Gemini3Pro-answers/`; `batch-3: batch-3-problems/, batch-3-human-solution/, batch-3-AI-solutions/, batch-3-reviews/, batch-3-costs/` | 纯自然语言研究级证明多批次基准（非形式化机检）；打包人类作者证明、多模型原始提交、评审意见与成本记录；代码为 AGPL-3.0 协议。 |
| `putnambench` | **UT Austin (Trishul Lab)** — [trishullab/PutnamBench](https://github.com/trishullab/PutnamBench)（[榜单](https://trishullab.github.io/PutnamBench/leaderboard)） | 第三方 | 形式化 | 形式化题面(含sorry);题库;评测 | 2024-04-26 | 2026-11-10 | Apache-2.0 (Lean4/Isabelle) / MIT (Coq) | `lean4/src/`, `lean4/lakefile.lean`, `lean4/check_docstrings.lean`, `isabelle/`, `coq/`, `informal/` | **仅含形式化题面（`sorry` 占位，不含解答）** 与非形式化题面，共 1,724 条（672 道 Lean 4）；榜单禁止公开测试集解答以降低污染风险，评测须指明 commit 及 with/no answer 模式。 |
| `matharena` | **ETH Zurich (SRI)** — [eth-sri/matharena](https://github.com/eth-sri/matharena)（[榜单](https://matharena.ai)） | 第三方 | 混合 | 评测;代码;题库 | 2025-02-12 | 2026-11-09 | MIT | `configs/`, `data/`, `src/`, `leanlean/`, `arxivmath/`, `harness_wrapper/`, `scripts/` | 面向降低数据污染风险的实时竞赛与 ArXivLean 评测框架，代码与配置开源；运行商业模型需自备 API Key，自然语言证明依赖人工评委或校准脚本。 |
| `leandojo` | **Caltech (LeanDojo)** — [lean-dojo/LeanDojo](https://github.com/lean-dojo/LeanDojo) | 第三方 | 形式化 | 代码;题库 | 2023-06-14 | 2026-01-19 | MIT | `src/`, `scripts/`, `tests/`, `lean-toolchain`, `pyproject.toml` | **早期里程碑（维护至 2026）**；程序化交互与 Lean 4 证明轨迹抽取基础设施，大规模仓库抽取耗费较高 CPU 与本地缓存。 |
| `meta-minif2f` | **Meta FAIR** — [facebookresearch/miniF2F](https://github.com/facebookresearch/miniF2F) | 第三方 | 混合 | 形式化题面(含sorry);题库;自然语言证明文本 | 2022-10-20 | 2025-01-05 | MIT | `informal/`, `lean/`, `isabelle/`, `metamath/` | **早期里程碑维护版**；包含形式化题面（多以 `sorry` 占位）并补全非形式化题面与自然语言参考解答，适合自动形式化对照实验。 |

---

## 四、许可协议与可复现边界避坑清单

1. **“证明可复核” ≠ “生成可复现”**：OpenAI（`openai/math`、`ten-proofs`）、Anthropic（`formal-math`、`fermats-last-theorem`）、Google DeepMind（`superhuman` 下的 `aletheia/` 与 `leap/`）、Harmonic（`IMO2025`）、ByteDance（`Seed-Prover`）与 Axiom（`Putnam2025`）的**生成端模型均为闭源或内部版本**。上述仓库提供的可复现性主要是**验证端可复现**（`lake build` / Comparator / SafeVerify / nanoda）。若需**端到端本地复现生成与验证**，建议优先取用 `Goedel-Prover-V2`（8B/32B）、`DeepSeek-Prover-V2`（7B/671B）、`DeepSeek-Math-V2`（685B）、`LongCat-Flash-Prover`（560B MoE）并搭配 `kimina-lean-server`。
2. **明确区分三类“证明材料”的核验成本**：
   - **`可机检证明脚本`**：可由 Lean 4 内核机械校验逻辑推理无误，但仍须人工核查定理陈述是否等价于原数学命题、定义是否隐含退化条件以及所依赖的公理集合。
   - **`自然语言证明文本`**：包括 PDF、TeX、TXT、JSONL 模型输出，未经形式内核检验，可能包含隐蔽跳步或错误（例如 OpenAI `oai-first-proof` 第 2 题在社区审查后已确认为错误），使用时必须经过领域专家或严格评测复核。
   - **`形式化题面(含sorry)`**：仅含命题陈述与 `sorry` 占位（如 `formal-conjectures`、`formal-imo`、`PutnamBench`、`miniF2F`），用于评测或自动形式化基准，不可误作已证明语料直接入库。
3. **开源许可分层与缺省条款**：
   - **高自由度商用友好**：`MIT` / `Apache-2.0`（`openai/math`、`openai/ten-proofs`、`anthropics/formal-math`、`anthropics/fermats-last-theorem`、`google-deepmind/formal-conjectures`、`DeepSeek-Math-V2`、`AxiomMath/Putnam2025`、`LongCat-Flash-Prover`、`kimina-lean-server`、`matharena`）。
   - **强传染或混合条款**：`1stproof/batch-1..3` 代码采用 `AGPL-3.0`，数据/文档另受 `DATA-LICENSE.md` 约束；`google-deepmind/superhuman` 代码为 Apache-2.0、数据材料为 CC-BY-4.0；`DeepSeek-Prover-V2` 权重受 `LICENSE-MODEL` 约束。
   - **未附开源许可（谨慎直接再分发）**：`aw31/openai-imo-2025-proofs`、`harmonic-ai/IMO2025`、`prove2me/prove2me_workspace` 及 OpenAI/DeepMind 官方 PDF 附件均未声明开源许可证，默认仅作研究查验与引用。

---

## 五、可直接取用的具体证明材料样本（5 组精选）

以下样本均直接取自各仓库已核验的一手源文件，清晰标注各自属于 **可机检校验脚本**、**形式化题面**、**自然语言证明文本** 还是 **可执行几何输入**。

### 样本 1：Anthropic 费马大定理终极公理与 Mathlib 等价校验脚本（可机检校验脚本，Lean 4.33.1）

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

### 样本 2：Anthropic 希尔伯特空间不变子空间问题 Palomar 独立陈述（形式化题面，Lean 4.34.1）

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

### 样本 3：OpenAI Erdős Problem 183（多色三角形拉姆齐数下界）Comparator 挑战文件（形式化题面含 `sorry`，Lean 4.32.0）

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

### 样本 4：IMO 2025 P1 同题双模态对照（OpenAI 自然语言证明文本 vs Harmonic Aristotle 形式化题面）

- **自然语言证明文本来源**：`aw31/openai-imo-2025-proofs` — [`problem_1.txt`](https://github.com/aw31/openai-imo-2025-proofs/blob/main/problem_1.txt)（约 11 KB 纯文本原始输出；核心骨架节选）
  - **命题**：给定整数 $n \ge 3$，求所有非负整数 $k$，使得存在 $n$ 条互异直线覆盖所有满足 $a,b \in \mathbb{Z}_{>0},\, a+b \le n+1$ 的格点，且恰有 $k$ 条“阳光直线”（不平行于 $x$ 轴、$y$ 轴或 $x+y=0$）。
  - **OpenAI 模型证明骨架**：
    1. **边界引理（$n \ge 4$）**：三角形 $T_n$ 边界格点集 $B_n$ 共有 $3n-3$ 个点；若 $n$ 条直线中不包含任何一条边线（$y=1$、$x=1$ 或 $x+y=n+1$），由凸性每条直线至多交 $\partial T_n$ 于 2 点，总共至多覆盖 $2n$ 个边界点，而 $n \ge 4$ 时 $3n-3 > 2n$，矛盾。
    2. **归纳降阶（$n \to n-1$）**：删去必存在的一条边线（非阳光直线），余下点集经恒等或单位平移与 $P_{n-1}$ 双射且保持阳光直线数 $k$ 不变，归纳降至 $n=3$。
    3. **基础情形（$n=3$）**：逐对枚举 $P_3$ 的 6 个点，证明仅 3 对点决定阳光直线且每条阳光直线至多过 $P_3$ 中 2 点；构造给出 $k \in \{0,1,3\}$，对唯一非阳光直线分 3 点/2 点 6 种情形反证 $k=2$ 不可能。
    4. **一般构造**：在 $n=3$ 的 $k=0,1,3$ 构造外依次添加斜边线 $x+y=5,\dots,n+1$，得出对一切 $n \ge 3$ 均有 $K_n = \{0,1,3\}$。

- **形式化题面来源**：`harmonic-ai/IMO2025` — [`HarmonicLean/StatementOnly_IMO2025P1.lean`](https://github.com/harmonic-ai/IMO2025/blob/main/HarmonicLean/StatementOnly_IMO2025P1.lean)（对应完整 103 KB 可机检证明见同目录 [`IMO2025P1.lean`](https://github.com/harmonic-ai/IMO2025/blob/main/HarmonicLean/IMO2025P1.lean)）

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

---

### 样本 5：Google DeepMind 双线可直接跑通材料（FormalConjectures 局部可机检证明 + AlphaGeometry 几何样例）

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
- **研究自然语言长证明与自验证（Generator–Verifier–Reviser）**：首选 `DeepSeek-Math-V2`（开源权重 + 自然语言 `outputs/*.jsonl`）+ `google-deepmind/superhuman`（`IMO-ProofBench` / `IMO-GradingBench` / `aletheia/`）+ `1stproof/batch-1..3`（人类证明与多模型原始输出横向对照）+ `openai/prm800k`（早期步骤级过程监督语料）。
