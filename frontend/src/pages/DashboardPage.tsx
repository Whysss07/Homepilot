import { ModuleCard } from "../components/ModuleCard";
import { StatCard } from "../components/StatCard";
import type { BudgetOverview, ExpenseItem, FamilyDetail, TaskItem } from "../types";

interface DashboardPageProps {
  family: FamilyDetail | null;
  tasks: TaskItem[];
  expenses: ExpenseItem[];
  budget: BudgetOverview | null;
  summary: string;
  loading: boolean;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("zh-CN", { style: "currency", currency: "CNY" }).format(value);
}

export function DashboardPage({ family, tasks, expenses, budget, summary, loading }: DashboardPageProps) {
  const pendingTasks = tasks.filter((task) => task.status !== "done").length;
  const dueSoonTasks = tasks.filter((task) => {
    if (!task.due_at) return false;
    return new Date(task.due_at).getTime() - Date.now() < 1000 * 60 * 60 * 24 * 3;
  }).length;
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0);

  const stats = [
    { title: "家庭成员", value: String(family?.members.length ?? 0), description: family?.name ?? "尚未加载家庭" },
    { title: "未完成任务", value: String(pendingTasks), description: `近 3 天内有 ${dueSoonTasks} 项即将到期` },
    { title: "本月支出", value: formatCurrency(expenseTotal), description: `共记录 ${expenses.length} 笔家庭支出` },
    {
      title: "预算余额",
      value: formatCurrency(budget?.remaining_budget ?? 0),
      description: budget ? `预算使用 ${budget.used_budget.toFixed(2)} / ${budget.total_budget.toFixed(2)}` : "尚未设置预算",
    },
  ];

  return (
    <section className="page-grid">
      <div className="stats-grid">
        {stats.map((item) => (
          <StatCard key={item.title} title={item.title} value={loading ? "加载中..." : item.value} description={item.description} />
        ))}
      </div>

      <div className="modules-grid">
        <ModuleCard
          title="事务中心"
          description="管理家庭待办、周期事项和责任分配。"
          bullets={[
            `当前任务总数 ${tasks.length} 项`,
            `${pendingTasks} 项尚未完成`,
            dueSoonTasks > 0 ? `${dueSoonTasks} 项临近截止` : "暂无紧急到期任务",
          ]}
        />
        <ModuleCard
          title="财务中心"
          description="记录支出、查看预算并生成家庭消费分析。"
          bullets={[
            `本月支出 ${formatCurrency(expenseTotal)}`,
            `共 ${expenses.length} 笔支出记录`,
            budget ? `预算余额 ${formatCurrency(budget.remaining_budget)}` : "可继续补充预算模块",
          ]}
        />
        <ModuleCard
          title="家庭协同"
          description="基于真实家庭成员和任务数据协同运转。"
          bullets={family?.members.map((member) => `${member.nickname}（${member.role}）`) ?? ["等待加载家庭成员"]}
        />
      </div>

      <div className="panel ai-summary">
        <h3>AI 家庭摘要</h3>
        <p>{loading ? "正在生成摘要..." : summary || "暂无摘要，请稍后重试。"}</p>
      </div>
    </section>
  );
}
