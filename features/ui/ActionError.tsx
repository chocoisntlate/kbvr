/** Full-width line for a flex-wrap button row; renders nothing without a message. */
export function ActionError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="w-full text-xs text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}
