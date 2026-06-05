type NotificationPanelProps = {
  unreadCount: number;
};

export function NotificationPanel({ unreadCount }: NotificationPanelProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <h2 className="text-sm font-medium text-white/80">Notification Center</h2>
      <p className="mt-2 text-sm text-white/60">
        {unreadCount} unread notification{unreadCount === 1 ? "" : "s"} ready for tray and in-app delivery.
      </p>
    </div>
  );
}

