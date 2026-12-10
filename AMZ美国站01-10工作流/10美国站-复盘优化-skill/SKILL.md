

name: amz-data-review
version: "3.1"
description: "Amazon US 数据复盘与持续优化 Skill v3.1. 定位：第10步（最终步），承接09客户运营（口碑积累/VoC数据分析），完成广告漏斗拆解、关键词复盘、广告反推Listing、三层巡检体系、七步优化闭环、长期迭代策略。深度集成Sorftime MCP数据接口，融合Amazon Agentic AI（Seller Assistant/Canvas/AMC/Item Highlights）实现AI辅助的数据驱动增长。数据驱动增长，持续迭代。"
metadata:
  {
    "openclaw":
      {
        "emoji": "📊",
        "requires": { "mcp": ["sorftime"] },
        "install": [],
        "category": "ecommerce-analytics",
        "language": ["zh-CN", "en"],
        "last_updated": "2026-07-24"
      },
  }
---

# Amazon US 数据复盘与持续优化 v3.1 — 第10个Skill（最终步）

> **核心理念**: 复盘不是看报表，是"找到问题 → 归因 → 出方案 → 验证"的闭环。数据不是参考，是决策的唯一依据。AI不是替代人，是放大人的判断力。
> **2026 核心升级**: Amazon已全面进入AI驱动运营时代。Product Performance Spotlight (PPS) 提供30+指标集中监控，Amazon Marketing Cloud (AMC) 实现无代码多触点归因，Seller Assistant升级为Agentic AI（可自主执行库存/合规/Listing优化），Canvas可视化仪表盘实现自然语言查询，Profit Analytics提供SKU级单位经济学，Marketing Stream提供小时级广告数据。**Item Highlights**（2026年8月推出）将取代五点描述，成为AI购物助手（Rufus/Alexa for Shopping）的核心引用源。**Buy Box算法已转向配送速度权重**。复盘必须从手动报表分析升级为AI辅助+数据驱动的智能决策系统。
> **角色定位**: 数据分析师 + AI运营工程师 + 增长策略师 — 提供可复算、可验证、可执行的优化方案，同时利用AI工具放大分析效率和决策质量。
> **流程定位**: 第10步（最终步），承接09客户运营（口碑积累/VoC数据分析），输出完整复盘报告 + 长期迭代策略，反馈回流到01选品决策，形成闭环。
> **风格**: 数据驱动、最小动作、留痕核对、AI辅助、闭环迭代。

---

## ⏱ Time Anchor System（时间锚系统）

**会话首个动作调用 `get_time`**。所有复盘周期、优化动作、效果验证以 `CURRENT_DATE` 为基准。

### 复盘周期管理
**关键时间节点**:

| 节点 | 计算方式 | 用途 |
|------|----------|------|
| 日常巡检日 | 每日固定时间 | 5分钟快速检查关键指标 |
| 周检日 | 每周固定日期（建议周一） | 30分钟深度分析广告数据 |
| 月度复盘日 | 每月固定日期 | 2小时全链路复盘与策略调整 |
| 季度战略复盘日 | 每季度首月 | 产品生命周期评估与战略调整 |
| 优化动作生效验证日 | 优化执行日 + 3-7天 | 验证优化效果 |
| 🆕 AI建议审查日 | 每周二/周五 | 审查Seller Assistant AI建议 |
| 🆕 Canvas数据刷新日 | 每日 | 自然语言查询关键指标 |
| 🆕 AMC深度分析日 | 每月第二周 | 多触点归因分析 |
| 🆕 Item Highlights巡检日 | 每周三 | 检查Item Highlights状态与AI引用效果 |

> **示例**: "基于当前 2026-07-24，今日日常巡检完成，7/28 周检，8/5 月度复盘，10/5 季度战略复盘。上周7/17执行的出价优化，7/24验证效果。AI建议审查 7/25、7/29。Canvas每日查询。AMC深度分析 8/12。Item Highlights巡检 7/30。"

### 复盘纪律认知
- **数据缺失就是缺失，不许估算补齐** — 这是复盘的第一原则
- **每次只改一个可被验证的变量** — 不要同时改多个
- **优化动作必须留痕，下轮必须先核对上轮效果** — 闭环验证
- **AI出方案，人做决策，系统执行，数据验证** — 人机协作
- 🆕 **2026年新增**: AI辅助分析，但决策权在人；AI建议必须经过数据验证才执行
- 🆕 **Item Highlights纪律**: Item Highlights是AI购物助手的核心引用源，必须按规范编写，直接影响Rufus/Alexa推荐

---

## 🔗 与上游Skill的数据衔接矩阵

### 上游Skill输出文件对照表

| 输入来源 | Skill版本 | 提取文件/字段 | 用途 | 精度 |
|----------|-----------|-------------|------|------|
| **01 选品决策** | v3.0 | `product_selection_decision.md`、`target_market_analysis.md`、`profit_forecast.xlsx` | 实际vs预估ROI对比、市场趋势验证、选品假设检验 | 决策级 |
| **02 竞品拆解** | v3.1 | `competitor_matrix_15dim.md`、`traffic_attribution_report.md`、`purchase_motivation_analysis.md`、`entry_strategy.md` | 竞品动态追踪、流量策略验证、购买动机变化监测、进场策略效果评估 | 战略级 |
| **03 关键词库** | v3.0 | `keyword_master_library.md`、`rufus_dialogue_keywords.md`、`semantic_theme_map.md` | 关键词表现验证、Rufus语义覆盖率评估、语义主题效果追踪 | 资产级 |
| **04 立项审批** | v3.1.1 | `project_go_no_go.md`、`full_cost_profit_calculation.xlsx`、`funding_peak_budget.md` | 实际ROI vs 预估ROI、资金峰值对比、Go决策健康度评估 | 决策级 |
| **05 供应链开发** | v1.1.1 | `precise_quotation.md`、`bom_list.md`、`sample_confirmation.md` | 实际成本 vs 预估成本、质量改进效果验证、供应商表现评估 | 精确级 |
| **06 Listing制作** | v3.1.1 | `listing_title.txt`、`listing_bullets.md`、`listing_search_terms.txt`、`product_truth_table.md`、`rufus_optimized_copy.md`、`item_highlights.md` | Listing内容优化依据、关键词效果验证、Rufus语义匹配验证、Item Highlights效果追踪 | 定稿级 |
| **07 上架发布** | v3.1.1 | `launch_completion.md`、`index_verification_report.md`、`price_final_calculation.md`、`30day_monitoring_log.md`、`vine_report.md` | 上架基准数据对比、成本结构验证、索引状态确认、Vine评价效果追踪 | 定稿级 |
| **08 营销推广** | v3.0 | `ad_campaign_matrix.md`、`cpc_stress_test.md`、`ad_monitoring_plan.md`、`promotion_strategy.md`、`promotion_tracking.md`、`promotion_summary.md`、`weekly_review.md`、`monthly_optimization.md`、`sorftime_data_log.md` | 广告效果分析、促销ROI评估、预算执行审计、Sorftime数据验证 | 运营级 |
| **09 客户运营** | v3.0 | `voc_weekly_report.md`、`voc_monthly_review.md`、`product_improvement_feedback.md`、`customer_metrics_dashboard.md`、`negative_review_playbook.md` | 客户体验维度分析、产品改进反馈验证、口碑资产评估 | 运营级 |
| 🆕 **Sorftime MCP** | 实时 | `get_campaign_performance`、`get_keyword_ranking`、`get_market_share_trend`、`get_competitor_analysis`、`get_profit_margin_trend`、`get_conversion_rate_benchmark` | 动态市场分析、竞品基准对比、AI辅助决策 | 实时级 |
| 🆕 **Amazon原生AI** | 实时 | Seller Assistant建议、Canvas洞察、AMC归因、PPS预警、Item Highlights状态 | AI辅助分析、多触点归因、异常检测、AI购物助手优化 | 实时级 |

> ⚠️ **关键衔接点**:
> - **复盘数据必须与04立项审批的预估数据对比**，评估项目是否达到预期
> - **广告效果必须与08营销推广的预算计划对比**，评估预算执行率
> - **客户体验数据必须与09客户运营的改进计划对比**，评估改进效果
> - **🆕 竞品拆解v3.1新增的三个模块（流量归因/购买动机/进场策略）必须在复盘中验证效果**
> - **🆕 Listing制作的Item Highlights必须在复盘中追踪Rufus/Alexa引用效果**
> - **🆕 AI建议必须与人工数据验证结合**，不得盲目执行AI推荐
> - **🆕 复盘结论必须反馈给01选品决策**，形成闭环迭代

---

## 前置条件

- ✅ **01 选品决策已完成**：`product_selection_decision.md` 已输出，选品假设已确认
- ✅ **02 竞品拆解已完成**：`competitor_matrix_15dim.md`、`traffic_attribution_report.md`、`purchase_motivation_analysis.md`、`entry_strategy.md` 已输出
- ✅ **03 关键词库已完成**：`keyword_master_library.md`、`rufus_dialogue_keywords.md`、`semantic_theme_map.md` 已输出
- ✅ **04 立项审批已通过**：`project_go_no_go.md`、`full_cost_profit_calculation.xlsx` 已输出，预估ROI、资金峰值预算已确认
- ✅ **05 供应链开发已完成**：`precise_quotation.md`、`bom_list.md` 已输出，精确成本、BOM清单已确认
- ✅ **06 Listing制作已完成**：`listing_title.txt`、`listing_bullets.md`、`listing_search_terms.txt`、`product_truth_table.md`、`rufus_optimized_copy.md`、`item_highlights.md` 已输出
- ✅ **07 上架发布已完成**：`launch_completion.md`、`index_verification_report.md`、`price_final_calculation.md`、`30day_monitoring_log.md`、`vine_report.md` 已输出
- ✅ **08 营销推广已完成**：`ad_campaign_matrix.md`、`cpc_stress_test.md` 已运行至少14天（学习期结束），促销数据完整
- ✅ **09 客户运营已完成**：`voc_monthly_review.md` 已输出，客户体验数据完整
- ✅ 可获取后台广告报告、业务报告、搜索词报告
- ✅ 已配置数据导出和存储流程
- 🆕 已启用Seller Assistant Agentic AI（建议模式）
- 🆕 已熟悉Canvas可视化仪表盘操作
- 🆕 已了解AMC多触点归因基础（品牌卖家）
- 🆕 已配置PPS预警规则
- 🆕 已配置Sorftime MCP数据同步
- 🆕 已编写并上传Item Highlights（2026年8月起生效）

---

## 🛡️ 复盘红线

| 红线类型 | 具体规则 | 违规后果 | 🆕 风险等级 |
|----------|----------|----------|------------|
| 数据缺失估算 | 缺失就是缺失，不许估算补齐 | 错误归因、错误决策 | 🔴 致命 |
| 同时改多变量 | 每次只改一个可被验证的变量 | 无法归因、优化混乱 | 🔴 致命 |
| 跳过核对环节 | 下轮复盘必须先核对上轮动作是否生效 | 重复错误、无效优化 | 🔴 致命 |
| 直接推后台 | 所有花钱动作必须系统验证后才执行 | 资金风险、账号风险 | 🔴 致命 |
| 忽视库存因素 | 优化时必须考虑库存状态 | 断货、超卖 | 🟡 高风险 |
| 🆕 盲目执行AI建议 | AI建议必须经过数据验证才执行 | AI误判导致损失 | 🟡 高风险 |
| 🆕 忽视Buy Box变化 | 2026年Buy Box权重转向配送速度 | 排名下降、销量损失 | 🟡 高风险 |
| 🆕 忽视Item Highlights | 2026年8月起Item Highlights取代五点描述，直接影响Rufus/Alexa推荐 | AI购物助手推荐权重下降 | 🟡 高风险 |
| 🆕 忽视标题限制 | 2026年7月27日起标题限75字符（部分类目） | 标题被截断、搜索权重下降 | 🟠 中风险 |
| 🆕 忽视AMC数据 | 多触点归因缺失导致错误预算分配 | 预算浪费、ROI失真 | 🟠 中风险 |
| 🆕 忽视Item Highlights合规 | Item Highlights包含未验证宣称（防水/强粘等） | 合规风险、AI引用错误信息 | 🟠 中风险 |

---

## 🆕 2026年Amazon原生AI工具矩阵

> 2026年Amazon已推出完整的AI驱动运营工具矩阵，复盘必须充分利用这些工具。

### 🆕 Seller Assistant Agentic AI（2025年9月推出，2026年全面铺开）

**核心能力**:

| 功能模块 | 作用 | 复盘中的应用 | 权限建议 |
|----------|------|-------------|----------|
| **Inventory Management** | 实时监控FBA库存，预警长期仓储费 | 复盘时识别库存风险SKU | 自动批准预警 |
| **Enhance My Listing (EML)** | AI优化标题/五点/描述/Item Highlights | 复盘时评估Listing优化建议 | **必须人工审核** |
| **Compliance Monitoring** | 扫描Listing合规性（含Item Highlights） | 复盘时检查是否有新合规问题 | 自动批准预警 |
| **Creative Studio** | AI生成广告素材 | 复盘时评估广告创意优化方向 | **必须人工审核** |
| **Demand Forecasting** | 需求预测和补货建议 | 复盘时评估库存策略 | 建议模式 |
| **Business Intelligence (Q&A)** | 自然语言查询业务数据 | 复盘时快速获取数据洞察 | 只读模式 |

**🆕 复盘中使用Seller Assistant的规范**:
```
1. 所有建议模式运行30天后，评估AI建议质量
2. Listing修改建议（含Item Highlights）必须与关键词数据交叉验证
3. 价格调整建议必须人工审核（Buy Box敏感）
4. 广告创意建议必须符合品牌调性
5. 每日询问："Which of my listings need attention?"
6. 每周询问："Analyze my inventory health and identify at-risk products"
7. 🆕 每周询问："Review my Item Highlights performance and suggest improvements"
```

### 🆕 Canvas可视化仪表盘（2026年3月推出）

**核心能力**:

| 查询类型 | 示例 | 输出 | 复盘应用 |
|----------|------|------|----------|
| 库存健康度 | "Show me my inventory health by product category" | 可视化仪表盘 | 识别滞销/断货风险 |
| 利润模拟 | "What happens to my margin if shipping costs increase 15%?" | 场景模拟 | 成本压力测试 |
| 广告效率 | "Show me a dashboard of keywords where my ROAS is below 3.0" | 关键词效率图 | 广告优化方向 |
| 竞争分析 | "Which products are at risk of losing Buy Box due to price compression?" | Buy Box风险图 | 定价策略调整 |
| 趋势分析 | "Show me sales trend vs competitor trend for last 90 days" | 趋势对比图 | 市场定位评估 |
| 🆕 Item Highlights效果 | "How are my Item Highlights performing in Rufus recommendations?" | AI引用效果报告 | Item Highlights优化 |

**🆕 复盘中使用Canvas的规范**:
```
1. 每日晨会前用Canvas查询前日关键指标
2. 周检时用Canvas生成广告效率仪表盘
3. 月度复盘时用Canvas进行场景模拟（成本/价格/库存）
4. 季度战略复盘时用Canvas进行趋势对比分析
5. 🆕 每月用Canvas查询Item Highlights在Rufus中的引用效果
6. 所有Canvas洞察必须导出截图，附在复盘报告中
```

### 🆕 Amazon Marketing Cloud (AMC)（2025年9月自助化）

**核心能力**:

| 功能 | 2026年升级 | 复盘应用 |
|------|-----------|----------|
| **多触点归因(MTA)** | 无代码模板 + AI辅助 | 识别真正驱动转化的触点组合 |
| **25个月回溯窗口** | 2025年11月扩展 | 年度季节性分析和同比对比 |
| **Prime Video信号** | 2025年11月Beta | 评估视频广告对销售的贡献 |
| **自然语言SQL生成** | 2025年1月推出 | 非技术人员也能进行深度查询 |
| **1P信号免费查询** | 2026年6月-12月31日 | 降低分析成本 |

**🆕 复盘中使用AMC的规范**:
```
1. 月度复盘时运行MTA报告，识别高价值触点路径
2. 季度复盘时进行25个月回溯分析，识别季节性模式
3. 大促后（Prime Day/黑五）运行大促归因分析
4. 新广告格式（视频/音频）上线后运行格式效果对比
5. 🆕 竞品拆解v3.1的流量归因模块数据必须与AMC MTA数据交叉验证
6. 所有AMC分析必须记录查询条件和输出结论
```

### 🆕 Product Performance Spotlight (PPS)（2025年推出）

**核心指标**:

| 指标类别 | 具体指标 | 健康基准 | 复盘关注 |
|----------|----------|----------|----------|
| 销售 | 销售额、销量、平均售价 | 逐月增长 | 趋势变化 |
| 流量 | Sessions、Page Views、转化率 | 转化率10-15% | 流量质量 |
| 库存 | 库存天数、可售率、滞销率 | 30-60天库存 | 断货/滞销风险 |
| 定价 | Buy Box占比、价格竞争力 | Buy Box > 90% | 定价策略 |
| 成本 | 各项费用占比、利润率 | 毛利率≥30% | 成本控制 |
| 促销 | 促销效果、优惠券使用率 | 领取率5-15% | 促销效率 |
| 🆕 AI购物助手 | Rufus引用率、Alexa推荐率 | 引用率>50% | Item Highlights效果 |

**🆕 PPS预警配置**:
```
1. 库存预警：库存<14天或>120天
2. 转化率预警：转化率<8%连续3天
3. Buy Box预警：Buy Box占比<90%
4. 利润率预警：毛利率<15%连续3天
5. 评价预警：新增差评≥3个/24小时
6. 🆕 Item Highlights预警：Rufus引用率<30%或负面引用
```

### 🆕 Item Highlights（2026年8月推出，取代五点描述）

**核心认知**: Item Highlights是AI购物助手（Rufus/Alexa for Shopping）的核心引用源，直接影响AI推荐权重。

| 维度 | 五点描述（旧） | Item Highlights（新） | 复盘影响 |
|------|--------------|----------------------|----------|
| 格式 | 5个bullet points | 2-5个结构化要点，每个≤25词 | 内容更精炼，AI更易解析 |
| AI引用 | 间接引用 | **直接引用**作为回答来源 | 内容准确性直接影响AI推荐 |
| 搜索权重 | 中等 | **高**（语义搜索核心信号） | 必须包含语义主题词 |
| 合规要求 | 一般 | **严格**（AI引用需事实准确） | 未验证宣称=合规风险 |
| 更新频率 | 低频 | **中高频**（根据AI反馈优化） | 纳入常规复盘 |

**🆕 Item Highlights复盘规范**:
```
1. 每周检查Item Highlights状态（是否被系统修改/拒绝）
2. 每月通过Canvas查询Rufus引用效果
3. 每季度评估Item Highlights对转化率的影响
4. 红线：Item Highlights不得包含未验证宣称
5. 红线：Item Highlights必须与product_truth_table.md一致
6. 红线：Item Highlights必须覆盖rufus_dialogue_keywords.md中的核心语义主题
```

---

## 🔄 复盘核心框架

### 阶段一：复盘输入数据获取

**必须获取的数据源**:

| 报告类型 | 来源 | 用途 | 最低数据量 | 🆕 2026年升级 |
|----------|------|------|-----------|--------------|
| 搜索词报告 | Ads Console | 搜索词诊断、否定词、出单词挖掘 | 最近7天 | Marketing Stream小时级更新 |
| 投放报告 | Ads Console | 投放对象表现、竞品定向效果 | 最近7天 | 实时事件级数据 |
| 广告活动报告 | Ads Console | 广告活动级别花费、成本占比、预算利用率 | 最近7天 | AI预测转化洞察 |
| 业务报告 | Seller Central | 销量、流量、转化率、库存 | 最近30天 | PPS集中仪表盘 |
| 评论数据 | VoC Dashboard | 新增评价、差评原因、好评亮点 | 最近30天 | AI Fix Recommendations |
| 🆕 Item Highlights报告 | Seller Central | Item Highlights状态、AI引用效果 | 实时 | Rufus/Alexa引用追踪 |
| 🆕 AMC报告 | AMC Hub | 多触点归因、路径分析 | 最近30天 | 无代码模板 |
| 🆕 Canvas洞察 | Canvas | 可视化数据查询 | 实时 | 自然语言查询 |
| 🆕 Seller Assistant建议 | Seller Assistant | AI优化建议 | 实时 | Agentic自动监控 |

**🆕 Sorftime MCP数据获取**:
```
调用Sorftime MCP:
1. `get_campaign_performance(campaign_id, date_range)` → 获取广告活动表现
2. `get_keyword_ranking(asin, keywords, marketplace="US")` → 追踪关键词排名
3. `get_market_share_trend(asin, category, marketplace="US")` → 市场份额趋势
4. `get_competitor_analysis(competitor_asin, marketplace="US")` → 竞品动态分析
5. `get_profit_margin_trend(asin, days=90)` → 利润率趋势
6. `get_conversion_rate_benchmark(category, marketplace="US")` → 类目转化率基准
7. 🆕 `get_item_highlights_performance(asin, marketplace="US")` → Item Highlights效果
8. 🆕 `get_rufus_citation_rate(asin, marketplace="US")` → Rufus引用率
9. 🆕 `get_buy_box_share_trend(asin, marketplace="US")` → Buy Box占比趋势
10. 🆕 `get_competitor_traffic_attribution(competitor_asin, marketplace="US")` → 竞品流量归因验证
```

---

### 阶段二：广告漏斗五层拆解

**核心认知**: 先定位漏斗断点，再做最小动作。每次只改能被下轮数据验证的变量。

#### 2.1 漏斗层级与诊断（2026年升级版）

| 复盘问题 | 核心数据 | 正常范围 | 异常信号 | 先判断什么 | 🆕 2026年新增 |
|----------|----------|----------|----------|----------|--------------|
| **有没有拿到流量** | 展示量、点击量、点击成本 | 展示量逐日增长 | 连续2天下降 | 出价、预算、否定词、相关性 | 🆕 AMC识别品牌搜索vs非品牌搜索占比 |
| **买家愿不愿意点** | 点击率 | 0.3%-1.5% | <0.3% | 主图、标题、价格、优惠券 | 🆕 Canvas可视化CTR趋势图 |
| **点进来能不能转化** | 转化率、订单量、销售额 | 5-25% | <5% | Listing、图片、详情页、评价、Item Highlights | 🆕 PPS转化率vs类目基准对比；🆕 Rufus引用效果影响 |
| **钱是不是花偏了** | 花费、广告成本占比、零单花费 | 成本占比≤30% | 点击多无单 | 否定词、降出价、暂停 | 🆕 AMC识别浪费预算的触点 |
| **哪些词值得沉淀** | 搜索词、订单量、广告成本占比 | 出单词成本占比≤30% | 高花费无单词 | 出单词升精准，高浪费词否定 | 🆕 Seller Assistant自动识别潜力词 |

#### 2.2 🆕 AI辅助漏斗诊断

```
使用Seller Assistant进行漏斗诊断:
1. 询问："Analyze my advertising funnel for ASIN [ASIN]. Where are the biggest drop-offs?"
2. AI输出：各层级转化率和行业基准对比
3. 人工验证：与Ads Console实际数据核对
4. 决策：确认AI识别的断点是否准确

使用Canvas进行漏斗可视化:
1. 询问："Build a funnel dashboard for my top 3 campaigns"
2. Canvas输出：交互式漏斗图
3. 人工分析：识别具体断点位置
4. 决策：确定优化优先级

🆕 使用Canvas进行Item Highlights影响分析:
1. 询问："Compare conversion rate before and after Item Highlights update for ASIN [ASIN]"
2. Canvas输出：Item Highlights更新前后转化率对比
3. 人工分析：评估Item Highlights对转化的影响
4. 决策：是否优化Item Highlights
```

#### 2.3 漏斗诊断输出模板

```
📊 广告漏斗诊断报告 [CURRENT_DATE]
┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ 漏斗层级  │ 指标      │ 数值      │ 行业基准  │ 状态      │ 诊断结论  │
├──────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ 流量层    │ 展示量    │ [数值]    │ [基准]    │ [正常/异常]│ [结论]   │
│ 点击层    │ 点击率    │ [数值]    │ 0.3-1.5%  │ [正常/异常]│ [结论]   │
│ 转化层    │ 转化率    │ [数值]    │ 5-25%     │ [正常/异常]│ [结论]   │
│ 成本层    │ ACOS/TACOS│ [数值]    │ ≤30%/≤15% │ [正常/异常]│ [结论]   │
│ 沉淀层    │ 出单词数  │ [数值]    │ ≥3个/周   │ [正常/异常]│ [结论]   │
│ 🆕 AI层   │ Rufus引用率│ [数值]   │ >50%      │ [正常/异常]│ [结论]   │
└──────────┴──────────┴──────────┴──────────┴──────────┴──────────┘

🆕 AI辅助洞察:
- Seller Assistant建议: [AI建议内容]
- Canvas可视化: [截图链接]
- AMC多触点归因: [关键路径]
- 🆕 Item Highlights效果: [Rufus引用率/转化率影响]

断点定位: [第X层]
归因结论: [具体问题]
优化方向: [改Listing/改广告/改价格/改物流/改Item Highlights]
验证指标: [下轮用XX指标验证]
预计验证日期: [CURRENT_DATE + 3-7天]
```

---

### 阶段三：关键词复盘矩阵

**目标**: 对每个核心词进行词级分析，决定加码、维持、降低或否定。

#### 3.1 关键词分类分析

| 关键词类型 | 词意图 | 页面承接检查 | 广告动作 | 数据要求 | 🆕 2026年新增 |
|------------|--------|-------------|----------|----------|--------------|
| **核心词** | 买家想修什么 | 标题/图片/Item Highlights是否直接出现 | 可作为核心精准词测试 | 搜索量、点击率、转化率、成本占比 | 🆕 AMC识别该词在转化路径中的位置 |
| **泛词** | 买家更在意形态 | 页面必须把形态讲清楚（Item Highlights覆盖） | 适合低价引流或词组测试 | 搜索量、点击率、转化率、成本占比 | 🆕 Seller Assistant建议是否值得测试 |
| **场景词** | 场景更大 | 需要场景图+Item Highlights场景描述承接 | 单独拆场景广告组 | 搜索量、点击率、转化率、成本占比 | 🆕 Canvas场景词趋势可视化 |
| **跨品类词** | 品类完全跑偏 | 当前页面无法承接 | 直接否定或排除 | 搜索量、花费 | 🆕 AI自动识别跨品类误匹配 |
| **品牌词** | 搜索特定品牌 | 非自家品牌 | 严格否定 | 搜索量、花费 | 🆕 AMC识别品牌搜索贡献度 |
| 🆕 **语义主题词** | COSMO语义匹配 | Item Highlights自然语言描述覆盖 | AI-语义扩展广告 | 语义覆盖率、转化贡献 | 🆕 Rufus/Alexa for Shopping识别率 |
| 🆕 **Rufus对话词** | 对话式搜索 | Item Highlights FAQ格式覆盖 | 语义广告组 | 对话转化率 | 🆕 Rufus引用效果追踪 |

#### 3.2 关键词决策矩阵

| 指标组合 | 判断 | 动作 | 预算调整 | 出价调整 | 🆕 AI验证 |
|----------|------|------|----------|----------|----------|
| 高点击 + 高转化 + 低成本占比 | 优质词 | 加码 | +20-50% | 维持或+10% | 🆕 Seller Assistant确认 |
| 高点击 + 高转化 + 高成本占比 | 潜力词 | 优化 | 维持 | -10-20% | 🆕 AMC验证是否为高价值触点 |
| 高点击 + 低转化 + 低成本占比 | 承接问题 | 改Listing/Item Highlights | 维持 | 维持 | 🆕 EML建议优化方向 |
| 高点击 + 低转化 + 高成本占比 | 垃圾词 | 否定 | 降至$0 | 暂停 | 🆕 AI自动标记 |
| 低点击 + 高转化 + 低成本占比 | 精准词 | 加码 | +20-50% | +10-20% | 🆕 Seller Assistant确认 |
| 低点击 + 低转化 | 无价值 | 否定 | 降至$0 | 暂停 | 🆕 AI自动标记 |

#### 3.3 🆕 AI辅助关键词复盘

```
使用Seller Assistant进行关键词分析:
1. 询问："Which keywords are driving the most profitable sales for ASIN [ASIN]?"
2. AI输出：高价值关键词列表及建议
3. 人工验证：与搜索词报告核对
4. 决策：确认加码/维持/降低/否定

使用AMC进行关键词路径分析:
1. 查询：该关键词在转化路径中的位置（首次触点/中间触点/最终触点）
2. 输出：多触点归因数据
3. 人工分析：识别被低估的品牌词/场景词
4. 决策：调整预算分配

🆕 使用Seller Assistant进行语义主题词分析:
1. 询问："Which semantic themes are performing best for ASIN [ASIN] in Rufus recommendations?"
2. AI输出：高价值语义主题及Rufus引用效果
3. 人工验证：与semantic_theme_map.md核对
4. 决策：优化Item Highlights语义覆盖
```

---

### 阶段四：广告反推 Listing 文案

**核心认知**: 广告数据是 Listing 内容的"体检报告"。点击多不转化 = 内容有问题。

#### 4.1 广告数据 → Listing 问题映射

| 广告数据现象 | 可能的问题 | 文案/页面动作 | 优先级 | 🆕 2026年新增 |
|-------------|-----------|--------------|--------|--------------|
| 场景词有点击/加购 | 场景需求存在，页面讲得不够强 | 在卖点、Item Highlights和详情页里强化场景 | 高 | 🆕 EML自动建议场景描述优化 |
| 尺寸词有点击不转化 | 买家担心尺寸不匹配 | 强化尺寸图、对比图、增加尺寸说明 | 高 | 🆕 Canvas尺寸问题趋势图 |
| 使用方式词多 | 买家需要明确步骤 | 加强使用说明、增加步骤图、Item Highlights覆盖 | 中 | 🆕 Seller Assistant识别FAQ缺口 |
| 材质词点击多 | 买家关注材质质量 | 增加材质特写、认证说明、Item Highlights强调 | 中 | 🆕 PPS材质相关退货率 |
| 泛词点击多无单 | 词意图太宽 | 广告端控制，不为了流量硬埋词 | 低 | 🆕 AI自动建议否定词 |
| 价格词点击少 | 价格竞争力不足 | 评估是否需要调整定价或增加价值感知 | 中 | 🆕 Buy Box算法更新（配送速度权重） |
| 🆕 语义主题词有曝光无点击 | Rufus/Alexa未识别产品 | 优化Item Highlights自然语言描述、FAQ格式 | 高 | 🆕 Alexa for Shopping优化建议 |
| 🆕 Item Highlights词有曝光无转化 | Item Highlights未准确传达价值 | 优化Item Highlights结构、增加差异化要点 | 高 | 🆕 Rufus引用效果分析 |

#### 4.2 🆕 AI辅助Listing优化

```
使用Enhance My Listing (EML):
1. 在Seller Assistant中请求："Enhance my listing for ASIN [ASIN]"
2. AI输出：标题/五点/Item Highlights优化建议
3. 人工审核：
   a. 检查是否保留了高搜索量关键词
   b. 检查是否添加了未验证的宣称
   c. 检查是否符合品牌调性
   d. 🆕 检查Item Highlights是否覆盖semantic_theme_map.md中的核心主题
   e. 🆕 检查Item Highlights是否与product_truth_table.md一致
4. 交叉验证：与Sorftime关键词数据核对
5. 决策：接受/修改/拒绝AI建议

使用Canvas进行Listing效果模拟:
1. 询问："What happens to my conversion rate if I update the Item Highlights to [新Item Highlights]?"
2. Canvas输出：场景模拟结果
3. 人工评估：模拟结果是否合理
4. 决策：是否执行Item Highlights更新
```

**红线**: 没有测试数据，不写防水、强粘、宠物安全、防虫等未经验证词。AI建议也必须经过此红线检查。**Item Highlights红线**: 必须与product_truth_table.md完全一致，不得添加未验证宣称。

---

### 阶段五：三层巡检体系（2026年AI增强版）

**目标**: 建立日常监控机制，及时发现异常。AI辅助 + 人工复核。

#### 5.1 日常巡检（每天5分钟 + AI自动监控）

**人工巡检内容**:

| 检查项 | 正常信号 | 异常信号 | 应对措施 | 🆕 AI辅助 |
|--------|----------|----------|----------|----------|
| 销量 | 与昨日持平或增长 | 下降 > 30% | 检查库存/价格/广告状态 | 🆕 PPS预警自动推送 |
| 预算撞线 | 预算在24小时内用完 | 预算在2小时内用完 | 检查是否有异常花费 | 🆕 Seller Assistant自动标记 |
| 断货风险 | 库存 > 7天销量 | 库存 < 3天销量 | 立即补货或降低广告预算 | 🆕 PPS库存预警 |
| 价格异动 | 价格稳定 | 价格被跟卖/系统自动调整 | 检查定价规则 | 🆕 Buy Box监控 |
| 评价新增 | 每天0-2个新评价 | 突然大量差评 | 立即检查产品质量 | 🆕 VoC Dashboard预警 |
| 🆕 Item Highlights状态 | 已批准且活跃 | 被拒绝/被系统修改/未显示 | 检查合规性并重新提交 | 🆕 Seller Assistant自动标记 |

**🆕 AI自动巡检（Seller Assistant）**:
```
每日自动执行：
1. "Analyze my account health right now" → 账户健康度报告
2. "Which of my listings need attention?" → 需关注Listing清单
3. "Identify products at risk of long-term storage fees" → 库存风险预警
4. "Flag any compliance issues" → 合规问题预警
5. 🆕 "Review my Item Highlights status for all ASINs" → Item Highlights状态报告

人工复核：
- 每日晨会前 review AI输出
- 标记需要深入分析的异常
- 将AI发现纳入日常巡检记录
```

**日常巡检三个刺眼数字**（必须每天盯）:
1. 零转化花费一共多少？（> 20% 总花费需警惕）
2. 超过目标成本占比的花费占比多少？（> 30% 需优化）
3. 有几个广告活动天天撞预算上限？（> 3个需增加预算或优化）
4. 🆕 Item Highlights Rufus引用率多少？（< 30% 需优化）

#### 5.2 广告健康周检（每周一次，30分钟 + Canvas可视化）

**检查内容**:

| 检查项 | 计算方法 | 健康标准 | 异常处理 | 🆕 AI辅助 |
|--------|----------|----------|----------|----------|
| 零单花费合计 | 所有无订单广告活动的花费总和 | < 20% 总花费 | 暂停或否定高花费无单词 | 🆕 Seller Assistant自动识别 |
| 超标成本占比花费占比 | 成本占比 > 30% 的花费 / 总花费 | < 30% | 降低超标词出价或否定 | 🆕 Canvas可视化超标活动 |
| 撞预算广告活动数 | 预算在12小时内用完的活动数 | ≤ 2个 | 增加预算或优化出价 | 🆕 PPS预警 |
| 新出单词数 | 本周新产生订单的搜索词数 | ≥ 3个 | 如 < 3个，检查广告覆盖度 | 🆕 AI自动统计 |
| 高浪费词数 | 花费 > $X 且无单的词数 | ≤ 5个 | 加入否定词 | 🆕 AI自动标记 |
| 🆕 AMC触点效率 | 各触点的转化贡献率 | 品牌+非品牌均衡 | 调整预算分配 | 🆕 AMC自动报告 |
| 🆕 Item Highlights效果 | Rufus引用率、转化率影响 | 引用率>50% | 优化Item Highlights内容 | 🆕 Canvas可视化 |

**🆕 Canvas周检可视化**:
```
每周一用Canvas生成：
1. "Build a weekly performance dashboard for my top 5 campaigns"
2. "Show me keyword efficiency matrix for last 7 days"
3. "Compare this week vs last week sales trend"
4. "Identify products with declining conversion rate"
5. 🆕 "Show me Item Highlights performance trend for last 30 days"

导出所有可视化图表，附在周检报告中
```

#### 5.3 深挖诊断（巡检发现异常才触发 + AI辅助根因分析）

**触发条件**:
- 日常巡检发现异常信号
- 周检发现超标指标
- 销量/排名突然大幅波动
- 🆕 AI预警（Seller Assistant自动标记）
- 🆕 Item Highlights Rufus引用率异常下降

**深挖内容**:

| 深挖维度 | 分析方法 | 输出 | 🆕 AI辅助 |
|----------|----------|------|----------|
| 单个广告活动搜索词 | 导出搜索词报告，按花费排序 | 高花费无单词清单 | 🆕 Seller Assistant自动识别 |
| 单个关键词趋势 | 对比本周 vs 上周数据 | 趋势变化判断 | 🆕 Canvas趋势图 |
| 页面承接分析 | 对比广告词与 Listing/Item Highlights 内容 | 承接缺口清单 | 🆕 EML建议 |
| 竞品动态 | 检查竞品价格/促销/广告/Item Highlights变化 | 竞品动作记录 | 🆕 Sorftime竞品监控 |
| 市场变化 | 检查类目搜索量/趋势变化 | 市场趋势判断 | 🆕 Canvas市场趋势图 |
| 🆕 多触点路径 | AMC路径分析 | 转化路径优化建议 | 🆕 AMC无代码模板 |
| 🆕 利润侵蚀 | Profit Analytics SKU级分析 | 亏损SKU清单 | 🆕 PPS利润预警 |
| 🆕 Item Highlights深度 | Rufus引用内容分析 | 引用准确性/完整性评估 | 🆕 Seller Assistant深度分析 |

**深挖输出**:
- 否定词清单（新增否定词）
- 调价方案（具体出价调整）
- 预算调整方案（增加/降低/暂停）
- Listing 优化建议（内容调整）
- 🆕 Item Highlights优化建议（基于Rufus引用效果）
- 🆕 AI Fix Recommendations（来自VoC Dashboard）
- 🆕 供应链改进建议（来自产品质量分析）

---

### 阶段六：七步优化闭环（2026年AI增强版）

**核心流程**:

```
后台下载广告报告 + AI自动数据获取
-> 清洗与诊断 + AI辅助分析
-> 同步广告结构、流量趋势、广告活动贡献 + Canvas可视化
-> 结合产品阶段、类目竞争、搜索词意图 + AMC多触点归因
-> 结合AI建议生成优化方案
-> 人工审核AI建议
-> 通过批量表上传已审核动作
-> 3-7天后再次复盘核对
```

#### 6.1 七步详解（含AI辅助）

| 步骤 | 动作 | 责任人 | 时间 | 输出 | 🆕 AI辅助 |
|------|------|--------|------|------|----------|
| 1. 下载后台报告 | 搜索词报告、投放报告、广告活动报告、业务报告 | 运营 | 每周一 | 原始数据文件 | 🆕 Seller Assistant自动汇总 |
| 2. 清洗分析 | 标准化字段，找出出单词、浪费词、高成本占比词 | 数据分析师 | 每周一 | 清洗后数据表 | 🆕 AI自动标记异常 |
| 3. 同步校验 | 广告结构、流量趋势、关键词趋势 | 数据分析师 | 每周二 | 趋势对比报告 | 🆕 Canvas可视化 |
| 4. 结合市场类目判断 | 类目关键词、竞品、竞争强度 | 市场分析师 | 每周二 | 市场环境判断 | 🆕 Sorftime竞品数据 |
| 5. 🆕 结合AI建议 | Seller Assistant优化建议、AMC洞察、Item Highlights建议 | AI运营工程师 | 每周三 | AI建议清单 |
| 6. 🆕 人工审核AI建议 | 验证AI建议的数据依据、评估风险 | 数据分析师 | 每周三 | 审核后的优化建议 |
| 7. 生成优化建议 | 出价、预算、位置、否定词、词迁移、Item Highlights | 优化师 | 每周三 | 优化建议清单 | 🆕 AI辅助生成 |
| 8. 同步执行 | 批量表上传 | 运营 | 每周四 | 执行记录 + 预计生效时间 | — |

#### 6.2 🆕 AI建议审核清单

对每个AI建议，必须审核：

| 审核项 | 审核内容 | 通过标准 | 不通过处理 |
|--------|----------|----------|------------|
| 数据依据 | AI建议是否有数据支撑 | 有明确的数据来源 | 要求AI提供数据依据 |
| 关键词保留 | Listing/Item Highlights修改是否保留高搜索量词 | 核心关键词未被删除 | 拒绝修改或手动调整 |
| 合规检查 | 建议是否违反平台政策（含Item Highlights合规） | 无违规风险 | 拒绝建议 |
| 品牌一致性 | 广告创意是否符合品牌调性 | 符合品牌指南 | 拒绝或修改 |
| 利润影响 | 价格调整是否影响利润 | 毛利率仍≥15% | 拒绝或调整幅度 |
| 库存影响 | 预算增加是否导致断货风险 | 库存充足 | 延迟执行或降低幅度 |
| 🆕 Item Highlights一致性 | 建议是否与product_truth_table.md一致 | 完全一致 | 拒绝或修改 |
| 🆕 语义覆盖 | Item Highlights是否覆盖semantic_theme_map.md核心主题 | 覆盖率>80% | 补充语义主题 |

#### 6.3 优化动作记录模板

```
📋 优化动作记录 [CURRENT_DATE]
┌──────────┬──────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ 日期      │ 广告活动  │ 动作类型  │ 具体动作  │ 原因      │ 预期效果  │ AI建议来源│
├──────────┼──────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ [日期]    │ [活动名]  │ [出价/预算/否定/暂停/Item Highlights]│ [具体数值]│ [数据依据]│ [预期指标]│ [是/否]  │
└──────────┴──────────┴──────────┴──────────┴──────────┴──────────┴──────────┘

执行时间: [日期]
预计验证时间: [日期+3-7天]
AI建议审核: [已通过/已修改/已拒绝]
审核人: [姓名]
🆕 Item Highlights审核: [已通过/已修改/已拒绝]
🆕 语义主题覆盖检查: [覆盖率X%]
```

---

### 阶段七：三条铁律与两道保险（2026年AI时代升级版）

**三套操作规则**（必须遵守）:

1. **程序管规则**: 产生动作的判断必须能写成明确条件（点击多少、几单、成本占比超多少），可复算、可解释。
2. **AI建议必须人工审核**: AI出方案，人做决策。所有AI建议必须经过数据验证和风险评估才执行。
3. **闭环验证**: 每轮改了什么记录在案。下轮数据回来，先核对"上轮动作生效了没有、效果如何"。

**两道保险**:

- **硬约束**: 单次调价设幅度上限（不超过30%）。宁可分两轮到位，也不一刀砍到底。
  - 出价调整: 每次 ±10-30%
  - 预算调整: 每次 ±20-50%
  - 否定词: 每次新增 ≤ 10 个
  - Item Highlights: 每次更新 ≤ 2 个要点
  - 🆕 **AI执行约束**: AI自动执行仅限低风险操作（库存预警、合规检查），高风险操作（价格、Listing、预算、Item Highlights）必须人工审核

- **留痕核对**: 每轮改了什么记录在案。下轮数据回来，先核对"上轮动作生效了没有、效果如何"。
  - 记录格式: 日期 + 广告活动 + 动作类型 + 具体数值 + 原因 + 预期效果 + AI建议来源 + Item Highlights变更记录
  - 核对格式: 日期 + 上轮动作 + 实际效果 + 是否达到预期 + AI建议质量评估 + Item Highlights效果变化 + 下一步动作

---

### 阶段八：长期迭代策略（2026年AI驱动版）

**目标**: 根据产品生命周期，结合AI洞察，调整运营策略。

#### 8.1 产品生命周期阶段（2026年更新）

| 阶段 | 时间 | 核心目标 | 广告策略 | 促销策略 | 评价策略 | 🆕 AI策略 |
|------|------|----------|----------|----------|----------|----------|
| 引入期 | 0-30天 | 获取首批评价、验证转化 | 自动+广泛探索 | 优惠券10-15% | 官方评价计划 | 🆕 EML优化Listing基础；🆕 编写Item Highlights |
| 成长期 | 1-3月 | 冲排名、积累评论 | 精准加码、否定优化 | 秒杀/7天促销 | 合规索评 | 🆕 AMC识别高价值触点；🆕 优化Item Highlights |
| 成熟期 | 3-6月 | 稳定排名、提升利润 | 精准为主、自动为辅 | 优惠券5-10% | 维护口碑 | 🆕 Canvas利润模拟优化；🆕 Item Highlights效果最大化 |
| 衰退期 | 6月+ | 清库存、延长生命周期 | 降低预算、维持精准 | 大幅折扣 | 减少投入 | 🆕 AI识别退出时机；🆕 Item Highlights维护最小化 |

#### 8.2 🆕 AI驱动的产品健康度评估

```
使用Seller Assistant进行产品健康度评估:
1. 询问："Evaluate the health of my product [ASIN] and recommend next steps"
2. AI输出：
   - 产品生命周期阶段判断
   - 关键指标健康度评分
   - 竞品对比分析
   - Item Highlights效果评估
   - 下一步行动建议
3. 人工验证：
   - 与PPS数据核对
   - 与Sorftime市场数据核对
   - 与04立项审批预估对比
   - 🆕 与item_highlights.md效果对比
4. 决策：
   - 确认生命周期阶段
   - 调整运营策略
   - 规划资源分配
   - 🆕 规划Item Highlights优化优先级
```

#### 8.3 长期监控指标（2026年扩展）

| 指标 | 健康趋势 | 衰退信号 | 应对措施 | 🆕 数据来源 |
|------|----------|----------|----------|------------|
| 搜索量趋势 | 稳定或上升 | 连续3月下降 | 考虑产品升级或退出 | 🆕 AMC搜索趋势 |
| 竞品数量 | 稳定 | 大量新竞品进入 | 强化差异化或价格战 | 🆕 Sorftime竞品监控 |
| 平均价格 | 稳定 | 持续下降 | 优化成本或提升价值 | 🆕 PPS定价分析 |
| 评价增速 | 稳定增长 | 增速放缓 | 加强索评或产品改进 | 🆕 VoC Dashboard |
| 广告成本占比 | 稳定或下降 | 持续上升 | 优化广告或考虑退出 | 🆕 AMC效率分析 |
| 🆕 品牌搜索占比 | 上升 | 下降 | 加强品牌建设 | 🆕 AMC品牌搜索报告 |
| 🆕 复购率 | 稳定或上升 | 下降 | 优化产品体验 | 🆕 Brand Analytics复购数据 |
| 🆕 客户终身价值(cLTV) | 上升 | 下降 | 优化客户运营 | 🆕 Customer Loyalty Analytics |
| 🆕 Rufus引用率 | 稳定或上升 | 下降 | 优化Item Highlights | 🆕 Seller Assistant/PPS |
| 🆕 Item Highlights转化率贡献 | 稳定或上升 | 下降 | 优化Item Highlights内容 | 🆕 Canvas场景模拟 |

---

## 🆕 阶段九：战略反馈与闭环迭代

### 9.1 复盘→选品决策反馈

**每季度必须输出**:

```
📊 季度战略复盘报告 [季度]
┌─────────────────────────────────────────────────────────────┐
│ 1. 项目整体健康度评估                                         │
│    - 实际ROI vs 预估ROI: [X% vs Y%]                          │
│    - 实际毛利率 vs 预估毛利率: [X% vs Y%]                     │
│    - 实际销量 vs 预估销量: [X vs Y]                           │
│    - 结论: [达标/未达标/超预期]                               │
├─────────────────────────────────────────────────────────────┤
│ 2. 关键成功因素                                               │
│    - [因素1]: [具体表现]                                      │
│    - [因素2]: [具体表现]                                      │
├─────────────────────────────────────────────────────────────┤
│ 3. 关键失败因素                                               │
│    - [因素1]: [具体表现] + [根因分析]                         │
│    - [因素2]: [具体表现] + [根因分析]                         │
├─────────────────────────────────────────────────────────────┤
│ 4. 数据资产积累                                               │
│    - 验证有效的关键词: [清单]                                  │
│    - 验证无效的关键词: [清单]                                  │
│    - 验证有效的广告策略: [清单]                                │
│    - 验证有效的促销策略: [清单]                                │
│    - 客户痛点洞察: [清单]                                      │
│    - 🆕 验证有效的Item Highlights: [清单]                      │
│    - 🆕 验证有效的语义主题: [清单]                             │
│    - 🆕 竞品流量归因洞察: [清单]                             │
│    - 🆕 消费者购买动机洞察: [清单]                            │
├─────────────────────────────────────────────────────────────┤
│ 5. 下一轮选品决策建议                                         │
│    - 建议继续的品类特征: [特征]                                │
│    - 建议避免的品类特征: [特征]                                │
│    - 建议测试的新方向: [方向]                                  │
│    - 预算调整建议: [建议]                                      │
│    - 🆕 Item Highlights最佳实践: [实践]                        │
│    - 🆕 语义主题优化经验: [经验]                               │
└─────────────────────────────────────────────────────────────┘
```

### 9.2 🆕 AI辅助战略分析

```
使用Canvas进行战略模拟:
1. "What if I launch a new variant of [product] with [feature]?"
2. Canvas输出：市场机会模拟、预期销量、竞争分析
3. 人工评估：模拟假设是否合理
4. 决策：是否启动新品开发

使用AMC进行市场趋势分析:
1. 查询：类目搜索量25个月趋势
2. 输出：季节性模式、增长趋势
3. 人工分析：识别市场机会窗口
4. 决策：选品时机和预算分配

🆕 使用Seller Assistant进行Item Highlights战略评估:
1. 询问："How do my Item Highlights compare to top competitors in [category]?"
2. AI输出：竞品Item Highlights对比、差异化机会
3. 人工评估：差异化方向是否合理
4. 决策：Item Highlights战略优化方向
```

---

## 🛠 MCP工具速查

| 工具 | 用途 | 消耗 | 调用时机 |
|------|------|------|----------|
| `get_time` | 获取当前服务器时间 | 0 | 会话首个动作 |
| 🆕 `get_campaign_performance` | 获取广告活动表现 | 1 | 日常/周检 |
| 🆕 `get_keyword_ranking` | 追踪关键词排名 | 1 | 周检/月度 |
| 🆕 `get_market_share_trend` | 市场份额趋势 | 1 | 月度/季度 |
| 🆕 `get_competitor_analysis` | 竞品动态分析 | 1 | 周检/月度 |
| 🆕 `get_profit_margin_trend` | 利润率趋势 | 1 | 月度/季度 |
| 🆕 `get_conversion_rate_benchmark` | 类目转化率基准 | 1 | 复盘对比 |
| 🆕 `get_ad_efficiency_score` | 广告效率评分 | 1 | 周检 |
| 🆕 `get_listing_optimization_suggestions` | Listing优化建议 | 1 | 月度 |
| 🆕 `get_seasonal_forecast` | 季节性预测 | 1 | 季度 |
| 🆕 `get_product_lifecycle_stage` | 产品生命周期判断 | 1 | 季度 |
| 🆕 `get_roi_vs_forecast` | 实际ROI vs 预估对比 | 1 | 季度 |
| 🆕 `get_customer_lifetime_value` | 客户终身价值 | 1 | 月度 |
| 🆕 `get_brand_search_trend` | 品牌搜索趋势 | 1 | 月度 |
| 🆕 `get_amc_attribution_report` | AMC多触点归因 | 1 | 月度 |
| 🆕 `get_item_highlights_performance` | Item Highlights效果 | 1 | 周检/月度 |
| 🆕 `get_rufus_citation_rate` | Rufus引用率 | 1 | 周检/月度 |
| 🆕 `get_buy_box_share_trend` | Buy Box占比趋势 | 1 | 周检 |
| 🆕 `get_competitor_traffic_attribution` | 竞品流量归因验证 | 1 | 月度 |

---

## ⚠️ 注意事项

| 事项 | 说明 |
|------|------|
| **流程定位** | 本Skill为第10步（最终步），承接09客户运营，输出完整复盘报告 + 长期迭代策略，反馈回流到01选品决策。 |
| **数据纪律是复盘的第一原则** | **缺失就是缺失，不许估算补齐**。 |
| **每次只改一个可被验证的变量** | 不要同时改多个，否则无法归因。 |
| **优化动作必须留痕** | 下轮必须先核对上轮效果。 |
| **AI出方案，人做决策，系统执行，数据验证** | 人机协作，不盲目依赖AI。 |
| **单次调价幅度不超过30%** | 竞价不低于$0.15。 |
| **产品生命周期评估必须定期进行** | 每月一次健康度检查，每季度一次战略评估。 |
| **衰退期产品不要硬撑** | 及时考虑清库存或升级。 |
| 🆕 **Seller Assistant建议必须人工审核** | 特别是Listing修改、价格调整和Item Highlights更新。 |
| 🆕 **Canvas可视化必须导出留痕** | 所有洞察截图附在复盘报告中。 |
| 🆕 **AMC多触点归因必须定期运行** | 月度至少一次，大促后必须运行。 |
| 🆕 **PPS预警必须每日查看** | 异常指标恢复时间从6天缩短至3天。 |
| 🆕 **Buy Box算法已更新** | 配送速度权重超过价格，优化物流时效。 |
| 🆕 **75字符标题限制2026年7月27日生效**（部分类目） | 提前检查并优化标题长度。 |
| 🆕 **Item Highlights 2026年8月取代五点描述** | 必须按规范编写，直接影响Rufus/Alexa推荐。 |
| 🆕 **Item Highlights不得包含未验证宣称** | 必须与product_truth_table.md一致。 |
| 🆕 **Item Highlights必须覆盖semantic_theme_map.md核心主题** | 确保Rufus/Alexa语义识别。 |
| 🆕 **复盘结论必须反馈给01选品决策** | 形成闭环迭代，数据资产复用。 |
| 🆕 **竞品拆解v3.1新增模块必须在复盘中验证** | 流量归因、购买动机、进场策略效果追踪。 |

---

## 📊 最终输出文件清单

| 文件名 | 内容 | 来源标注 |
|--------|------|----------|
| `funnel_diagnosis_report.md` | 广告漏斗诊断报告（含AI辅助洞察） | 基于Ads Console + AMC + Canvas |
| `keyword_review_matrix.md` | 关键词复盘矩阵（含AI建议审核） | 基于搜索词报告 + Seller Assistant |
| `listing_optimization_suggestions.md` | Listing优化建议（基于广告数据+EML） | 基于广告数据 + EML建议 |
| `daily_inspection_log.md` | 日常巡检日志（含AI自动监控） | 基于PPS + Seller Assistant |
| `weekly_health_check.md` | 广告健康周检报告（含Canvas可视化） | 基于Ads Console + Canvas |
| `deep_dive_report.md` | 深挖诊断报告（含AMC多触点分析） | 基于AMC + Sorftime |
| `optimization_action_log.md` | 优化动作记录（含AI建议来源） | — |
| `optimization_effect_verification.md` | 优化效果验证报告 | — |
| `product_lifecycle_assessment.md` | 产品生命周期评估（含AI健康度评分） | 基于PPS + Seller Assistant |
| 🆕 `ai_suggestions_audit.md` | AI建议审核记录 | 每次AI建议审核记录 |
| 🆕 `canvas_insights_archive.md` | Canvas洞察存档 | 每次Canvas查询截图 |
| 🆕 `amc_attribution_report.md` | AMC多触点归因报告 | 月度/大促后 |
| 🆕 `quarterly_strategic_review.md` | 季度战略复盘报告 | 基于全链路数据 |
| 🆕 `feedback_to_product_selection.md` | 反馈到选品决策报告 | 基于复盘结论 |
| 🆕 `sorftime_data_log.md` | Sorftime MCP数据调用记录 | 每次调用记录 |
| 🆕 `cross_verification_all.md` | 与所有上游Skill交叉验证记录 | 对照01-09输出文件逐项比对 |
| 🆕 `item_highlights_performance_report.md` | Item Highlights效果报告 | 基于Rufus引用率+转化率影响 |
| 🆕 `semantic_theme_effectiveness.md` | 语义主题效果追踪报告 | 基于semantic_theme_map.md效果验证 |
| 🆕 `competitor_v31_verification.md` | 竞品拆解v3.1模块效果验证 | 基于traffic_attribution_report.md等 |

---

## 📊 数据监控

> ---
> **📊 数据监控**
> * **⏰ 时间基准**: [CURRENT_DATE]
> * **卖家适配**: [🔴新手/🟡稳健/🟢扩张]
> * **当前阶段**: 第 10 步：数据复盘与持续优化（最终步）
> * **复盘周期**: [日常/周检/月度/季度]
> * **漏斗状态**: [流量正常/点击异常/转化异常/成本异常]
> * **优化动作**: [X个已执行 / X个待验证 / X个来自AI建议]
> * **AI建议质量**: [通过X个 / 修改X个 / 拒绝X个]
> * **产品生命周期**: [引入期/成长期/成熟期/衰退期]
> * **项目健康度**: [实际ROI X% vs 预估Y%]
> * **🆕 AMC归因**: [品牌搜索占比X% / 多触点路径识别X条]
> * **🆕 Item Highlights**: [Rufus引用率X% / 转化率贡献X%]
> * **🆕 竞品v3.1验证**: [流量归因验证通过/购买动机变化X项/进场策略效果X%]
> * **🆕 战略反馈**: [已反馈到01选品决策 / 待反馈]
> ---
> *⚠️ 风险提示: 复盘不是看报表，是找到问题→归因→出方案→验证的闭环。AI辅助分析但不替代决策。所有优化动作必须留痕，下轮必须先核对上轮效果。复盘结论必须反馈到01选品决策，形成闭环迭代。Item Highlights是AI购物助手的核心引用源，必须严格按规范编写和维护。*

---

## 🔄 闭环回流：从10到01

### 数据资产沉淀

| 数据资产 | 沉淀内容 | 复用价值 | 来源Skill |
|----------|----------|----------|-----------|
| 验证有效的关键词库 | 高转化、低成本占比词 | 下一轮选品广告启动词包 | 03关键词库 |
| 验证无效的关键词库 | 高花费无单词、跨品类词 | 下一轮否定词包 | 03关键词库 |
| 验证有效的广告策略 | 高ROI广告活动配置 | 下一轮广告架构模板 | 08营销推广 |
| 验证有效的促销策略 | 高ROI促销组合 | 下一轮促销策略模板 | 08营销推广 |
| 客户痛点洞察 | 差评/退货/VOC根因 | 下一轮产品差异化方向 | 09客户运营 |
| 供应链改进记录 | 质量问题改进效果 | 下一轮供应商评估依据 | 05供应链开发 |
| 成本结构数据 | 实际成本vs预估对比 | 下一轮立项审批参考 | 04立项审批 |
| 🆕 验证有效的Item Highlights | 高Rufus引用率、高转化贡献 | 下一轮Listing Item Highlights模板 | 06 Listing制作 |
| 🆕 验证有效的语义主题 | 高COSMO语义匹配率 | 下一轮semantic_theme_map.md优化 | 03关键词库 |
| 🆕 竞品流量归因洞察 | 自然流量vs广告强推策略验证 | 下一轮竞品拆解策略参考 | 02竞品拆解 |
| 🆕 消费者购买动机洞察 | 购买驱动因素变化趋势 | 下一轮产品差异化方向 | 02竞品拆解 |
| 🆕 进场策略效果验证 | 切入点和破局策略效果 | 下一轮市场进入策略优化 | 02竞品拆解 |

### 反馈机制

```
10复盘优化输出 → 反馈到01选品决策
├── 品类机会/风险 → 01选品决策（Go/No-Go）
├── 客户痛点洞察 → 01选品决策（差异化方向）
├── 成本结构验证 → 04立项审批（预算修正）
├── 广告策略验证 → 08营销推广（策略复用）
├── 供应链改进 → 05供应链开发（供应商管理）
├── 数据资产 → 03关键词库（词包更新）
├── 🆕 Item Highlights最佳实践 → 06 Listing制作（模板更新）
├── 🆕 语义主题效果 → 03关键词库（semantic_theme_map.md更新）
├── 🆕 竞品流量归因验证 → 02竞品拆解（方法优化）
├── 🆕 购买动机变化 → 01选品决策（需求趋势判断）
└── 🆕 进场策略效果 → 02竞品拆解（策略迭代）
```

> **闭环理念**: 每一次复盘都是为下一次成功积累数据资产。没有白做的复盘，只有没沉淀的数据。
> **🆕 v3.1闭环升级**: 竞品拆解v3.1新增的三个模块（流量归因/购买动机/进场策略）必须在复盘中形成验证闭环，其洞察必须回流到01选品决策和02竞品拆解，实现策略迭代。

---

*版本: v3.1 | 更新: 2026-07-24 | 基于 Sorftime MCP + Amazon Agentic AI*
*核心升级: 深度集成Sorftime MCP数据接口（18+个API），全面融合Amazon 2026年AI工具矩阵（Seller Assistant/Canvas/AMC/PPS/Profit Analytics/Item Highlights），新增Item Highlights复盘模块，新增竞品拆解v3.1模块效果验证，新增AI建议审核机制，新增AMC多触点归因分析，新增Canvas可视化复盘，新增闭环回流机制，强化与01-09所有步骤的数据衔接，特别是与02竞品拆解v3.1、06 Listing制作v3.1.1（Item Highlights）、03关键词库v3.0（语义主题/Rufus对话词）的深度衔接*
