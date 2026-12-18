export type ZoneMessageProps = {
  message: { title: string; body?: string };
  actionLabel?: string;
  onAction?: () => void;
};
