import { expenses } from "../data/mock";

export function FinancePage() {
  return (
    <section className="page-grid">
      <div className="panel">
        <div className="panel-header">
          <h3>本月支出记录</h3>
          <button className="primary-btn">新增记账</button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>分类</th>
              <th>金额</th>
              <th>支付方式</th>
              <th>备注</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={`${expense.category}-${expense.note}`}>
                <td>{expense.category}</td>
                <td>{expense.amount}</td>
                <td>{expense.method}</td>
                <td>{expense.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <h3>AI 财务建议</h3>
        <p>本月餐饮支出占比较高，建议设置每周外卖预算，并将固定订阅统一梳理到周期账单模块。</p>
      </div>
    </section>
  );
}

