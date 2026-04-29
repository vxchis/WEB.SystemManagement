import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../modules/auth/AuthContext';

export function LoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-promo">
          <div className="eyebrow">SystemManagement</div>
          <h1>Nền tảng điều hành công việc theo role, phòng ban và nhóm phòng ban</h1>
          <p>
            Tối ưu cho quy trình giao việc, cập nhật tiến độ, đính kèm nhiều tài liệu và thông báo realtime bằng SignalR.
          </p>
          <div className="promo-list">
            <div className="promo-item">Role cao hơn bao hàm quyền role thấp hơn.</div>
            <div className="promo-item">Dữ liệu chặn theo phòng ban và nhóm phòng ban.</div>
            <div className="promo-item">Giao việc cho cấp dưới, theo dõi tiến độ và file kết quả.</div>
          </div>
        </section>

        <form className="login-card" onSubmit={submit}>
          <div>
            <div className="eyebrow">Đăng nhập</div>
            <h2>Chào mừng quay lại</h2>
            <p className="muted">Dùng tài khoản đã seed hoặc tài khoản do admin tạo.</p>
          </div>
          {error && <div className="alert">{error}</div>}
          <label>Tên đăng nhập</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
          <label>Mật khẩu</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={loading}>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</button>
          <div className="muted small">Tài khoản mặc định: admin / Admin@123</div>
        </form>
      </div>
    </div>
  );
}
