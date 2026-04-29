import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../modules/auth/AuthContext';
import { NotificationBell } from './NotificationBell';

const ROLE_LEVELS = {
  ChuyenVien: 10,
  PhoPhong: 60,
};

const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan', minLevel: 10 },
  { to: '/tasks', label: 'Công việc', minLevel: 10 },
  { to: '/departments', label: 'Phòng ban', minLevel: 60 },
  { to: '/department-groups', label: 'Nhóm phòng ban', minLevel: 60 },
  { to: '/employees', label: 'Nhân sự', minLevel: 60 },
  { to: '/users', label: 'Người dùng', minLevel: 60 },
] as const;

export function Layout() {
  const { user, logout, hasLevel } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const doLogout = () => {
    logout();
    navigate('/login');
  };

  const currentLabel = NAV_ITEMS.find((item) => item.to === location.pathname)?.label ?? 'SystemManagement';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-block">
          <div className="brand-mark">SM</div>
          <div>
            <div className="brand">SystemManagement</div>
            <div className="muted small">.NET 10 + React + SignalR</div>
          </div>
        </div>

        <div className="profile-card">
          <strong>{user?.fullName}</strong>
          <div className="muted small">{user?.roleCode} · {user?.departmentName ?? 'Chưa gắn phòng ban'}</div>
          <div className="profile-scope">
            <span className="scope-chip">Role level: {user?.roleLevel ?? 0}</span>
            {user?.departmentGroupIds?.length ? <span className="scope-chip">Nhóm phòng ban: {user.departmentGroupIds.length}</span> : null}
          </div>
        </div>

        <nav>
          {NAV_ITEMS.filter((item) => hasLevel(item.minLevel)).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={() => setMenuOpen(false)}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="muted small">Role cao hơn tự bao hàm quyền role thấp hơn.</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar card-soft">
          <div className="topbar-left">
            <button className="ghost-button mobile-toggle" onClick={() => setMenuOpen((v) => !v)}>
              ☰
            </button>
            <div>
              <div className="eyebrow">Hệ thống quản lý điều hành công việc</div>
              <strong>{currentLabel}</strong>
              <div className="muted small">Realtime giao việc, phạm vi theo role và phòng ban/nhóm phòng ban.</div>
            </div>
          </div>
          <div className="topbar-actions">
            <NotificationBell />
            <button className="secondary-button" onClick={doLogout}>Đăng xuất</button>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
