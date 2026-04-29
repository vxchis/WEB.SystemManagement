import { useEffect, useMemo, useState } from 'react';
import { http } from '../api/http';
import type { DashboardSummary } from '../types';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    http.get<DashboardSummary>('/dashboard/summary').then((res) => setSummary(res.data));
  }, []);

  const completionRate = useMemo(() => {
    if (!summary?.totalTasks) return 0;
    return Math.round((summary.completedTasks / summary.totalTasks) * 100);
  }, [summary]);

  const workloadBalance = useMemo(() => {
    const total = summary?.totalTasks ?? 0;
    const mine = summary?.myTasks ?? 0;
    if (!total) return 0;
    return Math.min(100, Math.round((mine / total) * 100));
  }, [summary]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Dashboard"
        title="Tổng quan điều hành"
        description="Theo dõi nhanh khối lượng công việc, tiến độ hoàn thành, phạm vi dữ liệu đang nhìn thấy theo role và phòng ban/nhóm phòng ban."
      />

      <div className="stats-grid">
        <StatCard label="Tổng công việc" value={summary?.totalTasks ?? 0} hint="Toàn bộ dữ liệu trong phạm vi được phép xem" />
        <StatCard label="Việc của tôi" value={summary?.myTasks ?? 0} hint="Công việc đang phụ trách hoặc được giao" tone="info" />
        <StatCard label="Hoàn thành" value={summary?.completedTasks ?? 0} hint={`Tỷ lệ hoàn thành ${completionRate}%`} tone="success" />
        <StatCard label="Quá hạn" value={summary?.overdueTasks ?? 0} hint="Cần ưu tiên xử lý ngay" tone={summary && summary.overdueTasks > 0 ? 'danger' : 'default'} />
        <StatCard label="Phòng ban nhìn thấy" value={summary?.visibleDepartments ?? 0} hint="Bao gồm phòng của bạn và các phòng cùng nhóm" tone="warning" />
      </div>

      <div className="dashboard-grid">
        <div className="card-soft insight-card">
          <div className="panel-heading">
            <div>
              <h3>Tiến độ điều hành</h3>
              <p className="muted">Mức độ hoàn thành và tỷ trọng việc của tôi trong tổng thể.</p>
            </div>
          </div>
          <div className="kpi-block">
            <div>
              <div className="muted small">Tỷ lệ hoàn thành</div>
              <div className="kpi-value">{completionRate}%</div>
            </div>
            <div className="linear-meter">
              <span style={{ width: `${completionRate}%` }} />
            </div>
          </div>
          <div className="kpi-block">
            <div>
              <div className="muted small">Tỷ trọng việc của tôi</div>
              <div className="kpi-value">{workloadBalance}%</div>
            </div>
            <div className="linear-meter linear-meter-blue">
              <span style={{ width: `${workloadBalance}%` }} />
            </div>
          </div>
        </div>

        <div className="card-soft quick-guide">
          <div className="panel-heading">
            <div>
              <h3>Luồng xử lý chuẩn</h3>
              <p className="muted">Phù hợp bài toán giao việc, theo dõi tiến độ và báo cáo.</p>
            </div>
          </div>
          <ol className="step-list">
            <li>Tạo nhiệm vụ và gắn tài liệu đầu vào.</li>
            <li>Giao cho cấp dưới trong đúng phạm vi role/phòng ban/nhóm phòng ban.</li>
            <li>Chuyên viên nhận việc, cập nhật tiến độ, tải lên file kết quả.</li>
            <li>Quản lý duyệt, hoàn thành và gửi thông báo realtime qua SignalR.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
