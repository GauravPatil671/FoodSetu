import React, { useEffect, useMemo } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const NotificationsPage: React.FC = () => {
  const { currentUser, notifications, markAllNotificationsRead } = useApp();

  const myNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter((n) => n.role === currentUser.accountType);
  }, [notifications, currentUser]);

  const unreadCount = myNotifications.filter((n) => !n.read).length;
  const isDonor = currentUser?.accountType === 'donor';

  useEffect(() => {
    if (currentUser && unreadCount > 0) {
      markAllNotificationsRead(currentUser.accountType);
    }
  }, [currentUser, unreadCount, markAllNotificationsRead]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={
          isDonor
            ? 'Stay updated on incoming NGO claim requests, direct offer responses, and pickup confirmations.'
            : 'Stay updated on claim request approvals, declines, pickups, and direct donation offers.'
        }
        actions={
          unreadCount > 0 && currentUser ? (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<CheckCheck size={15} />}
              onClick={() => markAllNotificationsRead(currentUser.accountType)}
            >
              Mark all as read ({unreadCount})
            </Button>
          ) : undefined
        }
      />

      {myNotifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description={
            isDonor
              ? 'You will receive updates here when NGOs request your donations, respond to direct offers, or complete pickups.'
              : 'You will receive updates here when your claim requests are accepted or declined, or when you receive direct donation offers.'
          }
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
