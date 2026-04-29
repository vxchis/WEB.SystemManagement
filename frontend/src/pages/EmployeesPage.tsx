import { useEffect, useMemo, useState } from 'react';
import { http } from '../api/http';
import type { Employee } from '../types';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';

export function EmployeesPage() {
  const [items, setItems] = useState<Employee[]>([]);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    http.get<Employee[]>('/employees').then((res) => setItems(res.data));
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.employeeCode} ${item.fullName} ${item.departmentName} ${item.positionName} ${item.managerEmployeeName ?? ''}`.toLowerCase().includes(q));
  }, [items, keyword]);

  const activeCount = useMemo(() => items.filter((item) => item.isActive).length, [items]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Cơ cấu nhân sự"
        title="Nhân sự và tuyến quản lý"
        description="Theo dõi mã nhân sự, phòng ban, chức vụ và quản lý trực tiếp để làm nền cho chức năng giao việc cho cấp dưới."
      />

      <div className="stats-grid compact-grid">
        <StatCard label="Tổng nhân sự" value={items.length} hint="Danh sách hồ sơ nhân sự" />
        <StatCard label="Đang hoạt động" value={activeCount} hint="Có thể giao việc / nhận việc" tone="success" />
      </div>

      <div className="toolbar card-soft">
        <input placeholder="Tìm theo mã nhân sự, tên, phòng ban, chức vụ..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="Không có nhân sự phù hợp" description="Thử đổi từ khóa tìm kiếm." />
      ) : (
        <div className="table-card card-soft">
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Họ tên</th>
                <th>Phòng ban</th>
                <th>Chức vụ</th>
                <th>Quản lý trực tiếp</th>
                <th>Liên hệ</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.employeeCode}</strong></td>
                  <td>{item.fullName}</td>
                  <td>{item.departmentName}</td>
                  <td>{item.positionName}</td>
                  <td>{item.managerEmployeeName ?? <span className="muted">Chưa gắn</span>}</td>
                  <td>
                    <div>{item.email || <span className="muted">Chưa có email</span>}</div>
                    <div className="muted small">{item.phoneNumber || 'Chưa có số điện thoại'}</div>
                  </td>
                  <td>
                    <StatusPill text={item.isActive ? 'Hoạt động' : 'Khóa'} tone={item.isActive ? 'success' : 'warning'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
