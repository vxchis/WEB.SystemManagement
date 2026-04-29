import { FormEvent, useEffect, useMemo, useState } from 'react';
import { http } from '../api/http';
import type { Department } from '../types';
import { useAuth } from '../modules/auth/AuthContext';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';

export function DepartmentsPage() {
  const [items, setItems] = useState<Department[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [keyword, setKeyword] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const { hasLevel } = useAuth();

  const canCreate = hasLevel(100);

  const load = () => http.get<Department[]>('/departments').then((res) => setItems(res.data));
  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    await http.post('/departments', { code, name, description: '' });
    setCode('');
    setName('');
    setOpenCreate(false);
    load();
  };

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.code} ${item.name} ${item.description ?? ''}`.toLowerCase().includes(q));
  }, [items, keyword]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Danh mục tổ chức"
        title="Quản lý phòng ban"
        description="Mỗi phòng ban là một phạm vi dữ liệu riêng. Khi được gộp vào cùng nhóm, các phòng trong nhóm có thể nhìn thấy dữ liệu của nhau theo quyền role."
        actions={canCreate ? <button type="button" onClick={() => setOpenCreate(true)}>+ Tạo phòng ban</button> : undefined}
      />

      <div className="stats-grid compact-grid">
        <StatCard label="Tổng phòng ban" value={items.length} hint="Toàn bộ danh mục" />
        <StatCard label="Đang hiển thị" value={filtered.length} hint="Theo bộ lọc hiện tại" tone="info" />
      </div>

      <div className="toolbar card-soft">
        <input placeholder="Tìm theo mã, tên phòng ban..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Tạo phòng ban mới"
        description="Dùng cho phân quyền, lọc dữ liệu và gộp nhóm phòng ban."
      >
        <form className="entity-form" onSubmit={create}>
          <div className="form-grid">
            <input required placeholder="Mã phòng ban" value={code} onChange={(e) => setCode(e.target.value)} />
            <input required placeholder="Tên phòng ban" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-actions modal-actions">
            <button type="button" className="secondary-button" onClick={() => setOpenCreate(false)}>Hủy</button>
            <button>Tạo phòng ban</button>
          </div>
        </form>
      </Modal>

      {filtered.length === 0 ? (
        <EmptyState title="Chưa có phòng ban phù hợp" description="Thử đổi từ khóa tìm kiếm hoặc tạo phòng ban mới." />
      ) : (
        <div className="table-card card-soft">
          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên</th>
                <th>Mô tả</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.code}</strong></td>
                  <td>{item.name}</td>
                  <td>{item.description || <span className="muted">Chưa có mô tả</span>}</td>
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
