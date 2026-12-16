import { connect } from 'void/ws';
import { z } from 'zod';

const workspaceRevision = z.object({ id: z.string(), revision: z.number().int().nonnegative() });

// The full workspace sync owns account changes, pending writes, retries and rebasing.
export function watchWorkspaceRevision(
  userId: string,
  currentRevision: () => number,
  refresh: () => Promise<void>,
) {
  const controller = new AbortController();
  let checking = false;
  const check = async () => {
    if (document.hidden || checking) {
      return;
    }
    checking = true;
    try {
      const response = await fetch('/api/workspace-revision', {
        cache: 'no-store',
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
      });
      const revision = response.ok ? workspaceRevision.parse(await response.json()) : null;
      if (
        !controller.signal.aborted &&
        !document.hidden &&
        (response.status === 401 ||
          (revision && (revision.id !== userId || revision.revision > currentRevision())))
      ) {
        await refresh();
      }
    } catch {
      // Reconnecting or returning to the tab reconciles missed updates.
    } finally {
      checking = false;
    }
  };
  const socket = connect('/api/workspace-updates/[userId]', {
    heartbeat: 'wake',
    params: { userId },
    releaseHiddenAfter: 60_000,
  });
  socket.on('open', check);
  socket.on('message', ({ revision }) => {
    if (!controller.signal.aborted && !document.hidden && revision > currentRevision()) {
      void refresh();
    }
  });
  window.addEventListener('focus', check);
  window.addEventListener('online', check);
  document.addEventListener('visibilitychange', check);
  return () => {
    controller.abort();
    socket.close();
    window.removeEventListener('focus', check);
    window.removeEventListener('online', check);
    document.removeEventListener('visibilitychange', check);
  };
}
