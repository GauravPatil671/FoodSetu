import React, { useMemo } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const NotificationsPage: React.FC = () => {
  const { currentUser, notifications, markAllNotificationsRead } = useApp();

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter((n) => n.role === currentUser.accountType);
  }, [notifications, currentUser]);

  const unreadCount = myNotifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#113627] via-[#174834] to-[#D4831D] p-5 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="font-[Manrope] text-2xl font-bold tracking-tight text-white">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-emerald-100/85">
            Stay updated on claim requests, approvals, pickups, and direct donation offers.
          </p>
        </div>

        {unreadCount > 0 && currentUser && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<CheckCheck size={15} />}
            onClick={() => markAllNotificationsRead(currentUser.accountType)}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 dark:border-white/25 dark:bg-white/10 dark:text-white"
          >
            Mark all as read ({unreadCount})
          </Button>
        )}
      </div>

      {myNotifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="You will receive updates here when claim requests are submitted, accepted, rejected, or picked up."
        />
      ) : (
        <div className="space-y-2.5">
          {myNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`flex items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                notif.read
                  ? 'border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-[#111513]'
                  : 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800/60 dark:bg-emerald-950/30'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  notif.read
                    ? 'bg-stone-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                    : 'bg-[#122D22] text-amber-400'
                }`}
              >
                <Bell size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {notif.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {formatDateTime(notif.createdAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {notif.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
