import type { APIRoute } from 'astro';
import openApi from '../../../specification/http-session.openapi.json?raw';

export const GET: APIRoute = () =>
  new Response(openApi, { headers: { 'Content-Type': 'application/json' } });
