import { FormEvent, useEffect, useMemo, useState } from 'react';
import { http } from '../api/http';
import type { Department, DepartmentGroup } from '../types';
import { useAuth } from '../modules/auth/AuthContext';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';
import { Modal } from '../components/Modal';

export function DepartmentGroupsPage() {
  const [groups, setGroups] = useState<DepartmentGroup[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [keyword, setKeyword] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const { hasLevel } = useAuth();

  const canManage = hasLevel(100);

  const load = () => {
    http.get<DepartmentGroup[]>('/department-groups').then((res) => setGroups(res.data));
    http.get<Department[]>('/departments').then((res) => setDepartments(res.data));
  };

  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    await http.post('/department-groups', { code, name, description: '' });
    setCode('');
    setName('');
    setOpenCreate(false);
    load();
  };

  const addDepartment = async (groupId: string, departmentId: string) => {
    if (!departmentId) return;
    await http.post(`/department-groups/${groupId}/departments`, { departmentId });
    load();
  };

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter((group) => {
      const text = `${group.code} ${group.name} ${group.description ?? ''} ${group.departments.map((d) => d.name).join(' ')}`.toLowerCase();
      return text.includes(q);
    });
  }, [groups, keyword]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Phạm vi dữ liệu liên phòng"
        title="Nhóm phòng ban"
        description="Dùng để gộp nhiều phòng ban thành một vùng dữ liệu dùng chung. Khi cùng nhóm, người có quyền phù hợp sẽ xem được dữ liệu của toàn nhóm."
        actions={canManage ? <button type="button" onClick={() => setOpenCreate(true)}>+ Tạo nhóm phòng ban</button> : undefined}
      />

      <div className="stats-grid compact-grid">
        <StatCard label="Tổng nhóm" value={groups.length} hint="Danh mục nhóm phòng ban" />
        <StatCard label="Phòng ban khả dụng" value={departments.length} hint="Sẵn sàng để gắn vào nhóm" tone="warning" />
      </div>

      <div className="toolbar card-soft">
        <input placeholder="Tìm theo mã nhóm, tên nhóm, phòng ban..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Tạo nhóm phòng ban"
        description="Ví dụ nhóm Nội vụ - Y tế - Lao động xã hội hoặc nhóm Văn hóa - Khoa học - Thông tin."
      >
        <form className="entity-form" onSubmit={create}>
          <div className="form-grid">
            <input required placeholder="Mã nhóm" value={code} onChange={(e) => setCode(e.target.value)} />
            <input required placeholder="Tên nhóm" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-actions modal-actions">
            <button type="button" className="secondary-button" onClick={() => setOpenCreate(false)}>Hủy</button>
            <button>Tạo nhóm</button>
          </div>
        </form>
      </Modal>

      {filtered.length === 0 ? (
        <EmptyState title="Chưa có nhóm phòng ban phù hợp" description="Tạo nhóm mới hoặc đổi từ khóa tìm kiếm." />
      ) : (
        <div className="grid list-grid">
          {filtered.map((group) => (
            <div className="card-soft" key={group.id}>
              <div className="panel-heading">
                <div>
                  <h3>{group.name}</h3>
                  <div className="muted">{group.code}</div>
                </div>
                <StatusPill text={group.isActive ? 'Đang dùng' : 'Tạm khóa'} tone={group.isActive ? 'success' : 'warning'} />
              </div>

              <div className="chip-wrap">
                {group.departments.length ? group.departments.map((department) => (
                  <span className="soft-chip" key={department.id}>{department.name}</span>
                )) : <span className="muted">Chưa có phòng ban trong nhóm.</span>}
              </div>

              {canManage && (
                <div className="inline-select-row">
                  <select onChange={(e) => addDepartment(group.id, e.target.value)} defaultValue="">
                    <option value="">Thêm phòng ban vào nhóm</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>{department.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
