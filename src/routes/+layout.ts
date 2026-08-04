// Static, client-side app — prerender the shell and skip SSR entirely so
// localStorage is available from the first render.
export const prerender = true;
export const ssr = false;
