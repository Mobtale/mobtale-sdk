export function PlayerMessage({
  message,
  isBusy = false,
  actionLabel,
  onAction,
}: {
  message: { title: string; body?: string };
  isBusy?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div class="mt-player-message" role="status" aria-busy={isBusy ? "true" : "false"}>
      {isBusy && <div class="mt-spinner" aria-hidden="true" />}
      <p class="mt-title">{message.title}</p>
      {message.body && <p class="mt-body">{message.body}</p>}
      {actionLabel && onAction && (
        <button type="button" class="mt-button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
