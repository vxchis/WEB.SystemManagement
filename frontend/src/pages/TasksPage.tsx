import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { http, API_BASE_URL } from '../api/http';
import type { AssignableUser, TaskFile, TaskItem } from '../types';
import { useAuth } from '../modules/auth/AuthContext';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { StatusPill } from '../components/StatusPill';
import { Modal } from '../components/Modal';

const taskStatus: Record<number, string> = {
  0: 'Nháp',
  1: 'Đã giao',
  2: 'Đã nhận',
  3: 'Đang làm',
  4: 'Chờ duyệt',
  5: 'Hoàn thành',
  6: 'Đã hủy',
};

const statusTone: Record<number, 'neutral' | 'info' | 'warning' | 'success' | 'danger'> = {
  0: 'neutral',
  1: 'info',
  2: 'info',
  3: 'warning',
  4: 'warning',
  5: 'success',
  6: 'danger',
};

const priorityText: Record<number, string> = {
  1: 'Thấp',
  2: 'Bình thường',
  3: 'Cao',
  4: 'Khẩn',
};

const sourceTypeText: Record<number, string> = {
  1: 'Văn bản đến',
  2: 'Chỉ đạo lãnh đạo',
  3: 'Phát sinh',
};

const baseUrl = (import.meta.env.VITE_HUB_BASE_URL ?? API_BASE_URL.replace(/\/api$/, ''));

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileList({ files }: { files: TaskFile[] }) {
  if (!files.length) return <div className="muted">Không có file.</div>;
  return (
    <ul className="file-list">
      {files.map((file) => (
        <li key={file.id}>
          <a href={`${baseUrl}${file.downloadUrl}`} target="_blank" rel="noreferrer">{file.fileName}</a>
          <span>{formatBytes(file.sizeBytes)}</span>
          <small>{file.uploadedByName}</small>
        </li>
      ))}
    </ul>
  );
}

export function TasksPage() {
  const [items, setItems] = useState<TaskItem[]>([]);
  const [users, setUsers] = useState<AssignableUser[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [progressFiles, setProgressFiles] = useState<Record<string, File[]>>({});
  const [completeFiles, setCompleteFiles] = useState<Record<string, File[]>>({});
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | string>('all');
  const [openCreate, setOpenCreate] = useState(false);
  const { hasLevel, user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    assignedToUserId: '',
    dueDate: '',
    priority: 2,
    sourceType: 3,
  });
  const [assignmentFiles, setAssignmentFiles] = useState<File[]>([]);

  const canManage = useMemo(() => hasLevel(60), [hasLevel]);

  const load = () => {
    setLoading(true);
    http.get<TaskItem[]>('/tasks')
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false));
    if (canManage) {
      http.get<AssignableUser[]>('/tasks/assignable-users').then((res) => setUsers(res.data));
    }
  };

  useEffect(() => { load(); }, [canManage]);

  const onFilesChange = (e: ChangeEvent<HTMLInputElement>, setter: (files: File[]) => void) => {
    setter(Array.from(e.target.files ?? []));
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('description', form.description);
    data.append('assignedToUserId', form.assignedToUserId);
    data.append('dueDate', new Date(form.dueDate).toISOString());
    data.append('priority', String(form.priority));
    data.append('sourceType', String(form.sourceType));
    assignmentFiles.forEach((file) => data.append('files', file));
    await http.post('/tasks', data, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm({ title: '', description: '', assignedToUserId: '', dueDate: '', priority: 2, sourceType: 3 });
    setAssignmentFiles([]);
    setOpenCreate(false);
    load();
  };

  const action = async (url: string, body?: unknown) => {
    await http.post(url, body ?? {});
    load();
  };

  const submitProgress = async (task: TaskItem) => {
    const data = new FormData();
    data.append('progressPercent', String(progress[task.id] ?? task.progressPercent));
    data.append('note', notes[task.id] ?? 'Cập nhật tiến độ từ giao diện');
    (progressFiles[task.id] ?? []).forEach((file) => data.append('files', file));
    await http.post(`/tasks/${task.id}/progress`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    setProgressFiles((prev) => ({ ...prev, [task.id]: [] }));
    load();
  };

  const completeTask = async (task: TaskItem) => {
    const data = new FormData();
    data.append('resultSummary', notes[task.id] ?? 'Hoàn thành từ giao diện');
    (completeFiles[task.id] ?? []).forEach((file) => data.append('files', file));
    await http.post(`/tasks/${task.id}/complete`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
    setCompleteFiles((prev) => ({ ...prev, [task.id]: [] }));
    load();
  };

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
      const statusMatches = statusFilter === 'all' || String(item.status) === statusFilter;
      const textMatches = !q || `${item.taskCode} ${item.title} ${item.description ?? ''} ${item.assignedToName} ${item.assignedByName} ${item.departmentName}`.toLowerCase().includes(q);
      return statusMatches && textMatches;
    });
  }, [items, keyword, statusFilter]);

  const summary = useMemo(() => ({
    total: items.length,
    overdue: items.filter((item) => item.isOverdue).length,
    review: items.filter((item) => item.status === 4).length,
    completed: items.filter((item) => item.status === 5).length,
  }), [items]);

  return (
    <section className="page-grid">
      <PageHeader
        eyebrow="Task workflow"
        title="Giao việc, cập nhật tiến độ và kết quả"
        description="Quản lý giao việc cho cấp dưới, đính kèm nhiều file đầu vào và file kết quả, đồng thời theo dõi trạng thái xử lý realtime bằng SignalR."
        actions={canManage ? <button type="button" onClick={() => setOpenCreate(true)}>+ Giao việc mới</button> : undefined}
      />

      <div className="stats-grid compact-grid">
        <StatCard label="Tổng nhiệm vụ" value={summary.total} hint="Trong phạm vi được phép xem" />
        <StatCard label="Chờ duyệt" value={summary.review} hint="Cần quản lý kiểm tra" tone="warning" />
        <StatCard label="Hoàn thành" value={summary.completed} hint="Đã đóng nhiệm vụ" tone="success" />
        <StatCard label="Quá hạn" value={summary.overdue} hint="Ưu tiên xử lý" tone={summary.overdue > 0 ? 'danger' : 'default'} />
      </div>

      <Modal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Tạo và giao việc"
        description="Chỉ giao được cho người có role thấp hơn và nằm trong phạm vi phòng ban hoặc nhóm phòng ban hợp lệ."
        size="lg"
      >
        <form className="entity-form" onSubmit={create}>
          <div className="form-grid two-columns">
            <input required placeholder="Tiêu đề nhiệm vụ" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input placeholder="Mô tả ngắn" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <select required value={form.assignedToUserId} onChange={(e) => setForm({ ...form, assignedToUserId: e.target.value })}>
              <option value="">Chọn cấp dưới / người được giao</option>
              {users.map((userItem) => (
                <option key={userItem.userId} value={userItem.userId}>
                  {userItem.fullName} - {userItem.roleCode} - {userItem.departmentName}
                </option>
              ))}
            </select>
            <input required type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}>
              <option value={1}>Thấp</option>
              <option value={2}>Bình thường</option>
              <option value={3}>Cao</option>
              <option value={4}>Khẩn</option>
            </select>
            <select value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: Number(e.target.value) })}>
              <option value={1}>Văn bản đến</option>
              <option value={2}>Chỉ đạo lãnh đạo</option>
              <option value={3}>Nhiệm vụ phát sinh</option>
            </select>
          </div>
          <label className="upload-box">
            <span>Tài liệu đầu vào / tài liệu xử lý (nhiều file)</span>
            <input type="file" multiple onChange={(e) => onFilesChange(e, setAssignmentFiles)} />
          </label>
          {assignmentFiles.length > 0 && <div className="muted">Đã chọn {assignmentFiles.length} file tài liệu.</div>}
          <div className="form-actions modal-actions">
            <button type="button" className="secondary-button" onClick={() => setOpenCreate(false)}>Hủy</button>
            <button disabled={!user}>Giao việc ngay</button>
          </div>
        </form>
      </Modal>

      <div className="toolbar card-soft toolbar-split">
        <input placeholder="Tìm theo mã việc, tiêu đề, người giao, người nhận, phòng ban..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(taskStatus).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {loading ? <div className="muted">Đang tải dữ liệu công việc...</div> : null}

      {filtered.length === 0 ? (
        <EmptyState title="Chưa có nhiệm vụ phù hợp" description="Tạo nhiệm vụ mới hoặc thử đổi bộ lọc." />
      ) : (
        <div className="list task-list">
          {filtered.map((task) => (
            <div className={`card-soft task-card ${task.isOverdue ? 'danger-border' : ''}`} key={task.id}>
              <div className="task-topline">
                <div>
                  <div className="task-code">{task.taskCode}</div>
                  <h3>{task.title}</h3>
                </div>
                <div className="task-pill-group">
                  <StatusPill text={taskStatus[task.status]} tone={statusTone[task.status]} />
                  <StatusPill text={priorityText[task.priority]} tone={task.priority >= 3 ? 'warning' : 'neutral'} />
                </div>
              </div>

              <div className="task-meta-grid">
                <div><span className="muted small">Phòng ban</span><div>{task.departmentName}</div></div>
                <div><span className="muted small">Nguồn việc</span><div>{sourceTypeText[task.sourceType]}</div></div>
                <div><span className="muted small">Người giao</span><div>{task.assignedByName}</div></div>
                <div><span className="muted small">Người nhận</span><div>{task.assignedToName}</div></div>
                <div><span className="muted small">Hạn xử lý</span><div>{new Date(task.dueDate).toLocaleString()}</div></div>
                <div><span className="muted small">Tiến độ</span><div>{task.progressPercent}% {task.isOverdue ? <strong className="danger">· Quá hạn</strong> : null}</div></div>
              </div>

              {task.description ? <p>{task.description}</p> : null}
              <div className="progress"><span style={{ width: `${task.progressPercent}%` }} /></div>

              <div className="attachment-section">
                <h4>Tài liệu giao việc</h4>
                <FileList files={task.assignmentFiles} />
              </div>

              <div className="task-actions task-actions-wrap">
                <button className="secondary-button" onClick={() => action(`/tasks/${task.id}/accept`)}>Nhận việc</button>
                <input type="number" min="0" max="100" placeholder="% tiến độ" value={progress[task.id] ?? ''} onChange={(e) => setProgress({ ...progress, [task.id]: Number(e.target.value) })} />
                <input placeholder="Ghi chú / kết quả" value={notes[task.id] ?? ''} onChange={(e) => setNotes({ ...notes, [task.id]: e.target.value })} />
                <label className="mini-upload">
                  <span>File tiến độ</span>
                  <input type="file" multiple onChange={(e) => setProgressFiles({ ...progressFiles, [task.id]: Array.from(e.target.files ?? []) })} />
                </label>
                <button onClick={() => submitProgress(task)}>Cập nhật</button>
                <button className="secondary-button" onClick={() => action(`/tasks/${task.id}/submit-review`)}>Trình duyệt</button>
                {canManage && (
                  <>
                    <label className="mini-upload">
                      <span>File kết quả</span>
                      <input type="file" multiple onChange={(e) => setCompleteFiles({ ...completeFiles, [task.id]: Array.from(e.target.files ?? []) })} />
                    </label>
                    <button onClick={() => completeTask(task)}>Hoàn thành</button>
                    <button className="danger-button" onClick={() => action(`/tasks/${task.id}/cancel`)}>Hủy</button>
                  </>
                )}
              </div>

              <div className="attachment-section">
                <h4>Lịch sử cập nhật</h4>
                {task.progressLogs.length === 0 ? <div className="muted">Chưa có cập nhật.</div> : null}
                {task.progressLogs.map((log) => (
                  <div className="progress-log" key={log.id}>
                    <div className="progress-log-header">
                      <div><strong>{taskStatus[log.status]}</strong> · {log.progressPercent}% · {log.actionByName}</div>
                      <StatusPill text={taskStatus[log.status]} tone={statusTone[log.status]} />
                    </div>
                    <div className="muted small">{new Date(log.createdAt).toLocaleString()}</div>
                    {log.note && <div>{log.note}</div>}
                    <FileList files={log.files} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
