import { tasks } from "../data/mock";

export function TasksPage() {
  return (
    <section className="page-grid">
      <div className="panel">
        <div className="panel-header">
          <h3>家庭事务列表</h3>
          <button className="primary-btn">新建任务</button>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>任务</th>
              <th>负责人</th>
              <th>截止时间</th>
              <th>状态</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.title}>
                <td>{task.title}</td>
                <td>{task.assignee}</td>
                <td>{task.dueDate}</td>
                <td>{task.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

