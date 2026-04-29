import { useEffect, useMemo, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { http, API_BASE_URL } from '../api/http';
import type { NotificationItem } from '../types';

const HUB_URL = (import.meta.env.VITE_HUB_BASE_URL ?? API_BASE_URL.replace(/\/api$/, '')) + '/hubs/notifications';

export function NotificationBell() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const unreadCount = useMemo(() => items.filter(x => !x.isRead).length, [items]);

  useEffect(() => {
    load();
    const token = localStorage.getItem('accessToken');
    if (!token) {
      return;
    }

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => localStorage.getItem('accessToken') ?? ''
      })
      .withAutomaticReconnect()
      .build();

    connection.on('notificationReceived', (notification: NotificationItem) => {
      setItems(prev => [notification, ...prev].slice(0, 20));
    });

    connection.start().catch(() => undefined);
    return () => {
      connection.stop().catch(() => undefined);
    };
  }, []);

  const load = async () => {
    const res = await http.get<NotificationItem[]>('/notifications?take=20');
    setItems(res.data);
  };

  const markRead = async (id: string) => {
    await http.post(`/notifications/${id}/read`);
    setItems(prev => prev.map(x => x.id === id ? { ...x, isRead: true } : x));
  };

  return (
    <div className="notifications">
      <div className="notification-title">Thông báo <span className="badge">{unreadCount}</span></div>
      <div className="notification-list">
        {items.length === 0 && <div className="muted">Chưa có thông báo.</div>}
        {items.map(item => (
          <button key={item.id} className={item.isRead ? 'notification-item read' : 'notification-item'} onClick={() => markRead(item.id)}>
            <strong>{item.title}</strong>
            <span>{item.message}</span>
            <small>{new Date(item.createdAt).toLocaleString()}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
