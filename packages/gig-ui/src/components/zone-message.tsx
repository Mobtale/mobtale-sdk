import type { ZoneMessageProps } from "../types/zone-message-props.js";

export function ZoneMessage({ message, actionLabel, onAction }: ZoneMessageProps) {
  return (
    <div class="mt-card mt-message" role="status">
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
