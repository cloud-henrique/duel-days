// Pages Function de `/api/friends` (change duelo-com-amigos): a lista dos amigos, recortada. A lógica fica em `server/`.
import type { Env } from '../../server/d1';
import { handleFriends } from '../../server/friends';

export const onRequest = (ctx: { request: Request; env: Env }) => handleFriends(ctx.request, ctx.env);
