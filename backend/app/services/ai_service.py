def build_household_summary(period: str) -> str:
    """
    AI 摘要服务占位实现。
    后续可以替换为大模型调用、RAG 检索和规则引擎混合编排。
    """
    if period == "monthly":
        return "本月家庭总支出平稳，餐饮与日用品支出占比较高，建议关注订阅类固定开销。"
    return "本周共记录 6 项家庭事务、4 笔支出，建议优先处理即将到期的账单与采购任务。"

