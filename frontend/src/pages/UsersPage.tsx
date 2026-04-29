import { FormEvent, useEffect, useMemo, useState } from 'react';
import { http } from '../api/http';
import type { Department, Position, Role, User } from '../types';
import { useAuth } from '../modules/auth/AuthContext';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';
import { Modal } from '../components/Modal';

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [keyword, setKeyword] = useState('');
  const [openCreate, setOpenCreate] = useState(false);
  const { hasLevel } = useAuth();

  const [form, setForm] = useState({
    username: '',
    password: 'User@123',
    fullName: '',
    email: '',
    phoneNumber: '',
    roleCode: 'ChuyenVien',
    departmentId: '',
    positionId: '',
  });

  const canCreate = hasLevel(100);

  const load = () => {
    http.get<User[]>('/users').then((res) => setUsers(res.data));
    http.get<Role[]>('/users/roles').then((res) => setRoles(res.data));
    http.get<Department[]>('/departments').then((res) => setDepartments(res.data));
    http.get<Position[]>('/employees/positions').then((res) => setPositions(res.data));
  };

  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    await http.post('/users', {
      ...form,
      departmentId: form.departmentId || null,
      positionId: form.positionId || null,
    });
    setForm({
      username: '',
      password: 'User@123',
      fullName: '',
      email: '',
      phoneNumber: '',
      roleCode: 'ChuyenVien',
      departmentId: '',
      positionId: '',
    });
    setOpenCreate(false);
    load();
  };

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return users;
    return users.filter((user) => `${user.username} ${user.fullName} ${user.roleCode} ${user.departmentName ?? ''}`.toLowerCase().includes(q));
  }, [users, keyword]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Tài khoản và phân quyền"
        title="Người dùng hệ thống"
        description="Mỗi tài khoản gắn role, phòng ban và chức vụ để làm căn cứ xác định phạm vi xem dữ liệu và giao việc."
        actions={canCreate ? <button type="button" onClick={() => setOpenCreate(true)}>+ Tạo tài khoản</button> : undefined}
      />

      <div className="stats-grid compact-grid">
        <StatCard label="Tổng tài khoản" value={users.length} hint="Đã tạo trong hệ thống" />
        <StatCard label="Admin / quản lý" value={users.filter((user) => user.roleLevel >= 60).length} hint="PhoPhong trở lên" tone="warning" />
      </div>

      <div className="toolbar card-soft">
        <input placeholder="Tìm theo username, họ tên, role, phòng ban..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
      </div>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Tạo người dùng mới"
        description="Khuyến nghị tạo theo đúng role thấp hơn hoặc bằng quyền của bạn ở môi trường thật."
        size="lg"
      >
        <form className="entity-form" onSubmit={create}>
          <div className="form-grid two-columns">
            <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            <input required placeholder="Mật khẩu" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input required placeholder="Họ tên" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input placeholder="Số điện thoại" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
            <select value={form.roleCode} onChange={(e) => setForm({ ...form, roleCode: e.target.value })}>
              {roles.map((role) => <option key={role.id} value={role.code}>{role.name}</option>)}
            </select>
            <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">Chọn phòng ban</option>
              {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
            <select value={form.positionId} onChange={(e) => setForm({ ...form, positionId: e.target.value })}>
              <option value="">Chọn chức vụ</option>
              {positions.map((position) => <option key={position.id} value={position.id}>{position.name}</option>)}
            </select>
          </div>
          <div className="form-actions modal-actions">
            <button type="button" className="secondary-button" onClick={() => setOpenCreate(false)}>Hủy</button>
            <button>Tạo tài khoản</button>
          </div>
        </form>
      </Modal>

      {filtered.length === 0 ? (
        <EmptyState title="Không có người dùng phù hợp" description="Thử đổi bộ lọc hoặc tạo tài khoản mới." />
      ) : (
        <div className="table-card card-soft">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Họ tên</th>
                <th>Role</th>
                <th>Phòng ban</th>
                <th>Liên hệ</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td><strong>{user.username}</strong></td>
                  <td>{user.fullName}</td>
                  <td>
                    <div>{user.roleCode}</div>
                    <div className="muted small">Level {user.roleLevel}</div>
                  </td>
                  <td>{user.departmentName ?? <span className="muted">Chưa gắn phòng ban</span>}</td>
                  <td>
                    <div>{user.email || <span className="muted">Chưa có email</span>}</div>
                    <div className="muted small">{user.phoneNumber || 'Chưa có số điện thoại'}</div>
                  </td>
                  <td>
                    <StatusPill text={user.isActive ? 'Hoạt động' : 'Khóa'} tone={user.isActive ? 'success' : 'warning'} />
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
