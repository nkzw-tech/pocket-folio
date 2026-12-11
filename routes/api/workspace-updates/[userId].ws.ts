import { defineRoom } from 'void/ws';
import { z } from 'zod';

export default defineRoom({
  actions: {
    async changed(ctx, revision: number) {
      await ctx.room.broadcast({ revision });
    },
  },
  messages: {
    client: z.never(),
    server: z.object({ revision: z.number().int().nonnegative() }),
  },
  onBeforeConnect(ctx) {
    if (!ctx.user || ctx.params.userId !== ctx.user.id) {
      return new Response('Forbidden', { status: 403 });
    }
  },
});
