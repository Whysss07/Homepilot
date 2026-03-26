import { ModuleCard } from "../components/ModuleCard";
import { StatCard } from "../components/StatCard";
import { stats } from "../data/mock";

export function DashboardPage() {
  return (
    <section className="page-grid">
      <div className="stats-grid">
        {stats.map((item) => (
          <StatCard key={item.title} title={item.title} value={item.value} description={item.description} />
        ))}
      </div>

      <div className="modules-grid">
        <ModuleCard
          title="事务中心"
          description="管理家庭待办、周期事项与责任分配。"
          bullets={["家庭任务分配", "周期提醒", "到期预警"]}
        />
        <ModuleCard
          title="财务中心"
          description="记录收入支出、监控预算、生成 AI 月报。"
          bullets={["记账分类", "预算预警", "月度分析"]}
        />
        <ModuleCard
          title="家庭资产"
          description="统一管理账单、保修、票据和重要物品。"
          bullets={["账单到期提醒", "物品位置管理", "保修期跟踪"]}
        />
      </div>

      <div className="panel ai-summary">
        <h3>AI 家庭摘要</h3>
        <p>
          本周家庭事务较多，建议优先处理 2 项即将到期的账单，并合并采购“牛奶、洗衣液、纸巾”以减少重复出行。
        </p>
      </div>
    </section>
  );
}

