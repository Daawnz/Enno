<script lang="ts">
  import type { Snippet } from "svelte";
  import { Star } from "@lucide/svelte";
  import * as m from "../../common/i18n/generated/messages.js";
  import iconUrl from "../../extension/icons/icon128.png";

  const { navLeading, showSitesLink = true }: { navLeading?: Snippet; showSitesLink?: boolean } = $props();

  const GITHUB_URL = import.meta.env.VITE_GITHUB_URL ?? "https://github.com/Daawnz/Enno";

  const STARS_CACHE_KEY = "enno:github-stars";

  // Compact, width-bounded formatting: the result never exceeds four
  // characters, which is what the reserved count slot is sized for.
  function formatStars(raw: string): string | null {
    const count = Number(raw.replaceAll(",", ""));
    if (!Number.isInteger(count) || count < 0)
      return null;
    if (count < 1000)
      return String(count);
    if (count < 10000)
      return `${(count / 1000).toFixed(1)}k`;
    return `${Math.round(count / 1000)}k`;
  }

  function readCachedStars(): string | null {
    try {
      const raw = localStorage.getItem(STARS_CACHE_KEY);
      return raw === null ? null : formatStars(raw);
    }
    catch {
      return null;
    }
  }

  // Live star count, fetched from shields.io: it always answers 200 (even
  // for a not-yet-public repo), so the request never trips Chromium's
  // "failed to load resource" console error and the strict Lighthouse
  // best-practices gate stays green. The last resolved count is cached in
  // localStorage and seeded into state synchronously, so repeat visits paint
  // the count on first render with no network wait and no layout shift;
  // every visit still revalidates in the background. The count lives in a
  // fixed-width (w-9) slot sized for the star icon plus the widest compact
  // form ("1.2k"), hidden via opacity until it resolves, so neither the async
  // insert nor a growing value can shift layout (CLS).
  let stars = $state<string | null>(readCachedStars());

  $effect(() => {
    const repo = new URL(GITHUB_URL).pathname.slice(1).replace(/\.git$/, "");
    const controller = new AbortController();
    fetch(`https://img.shields.io/github/stars/${repo}.json`, {
      signal: controller.signal,
    })
      .then(response => (response.ok ? response.json() : null))
      .then((data) => {
        if (typeof data?.value !== "string")
          return;
        const fresh = formatStars(data.value);
        if (!fresh || fresh === stars)
          return;
        stars = fresh;
        try {
          localStorage.setItem(STARS_CACHE_KEY, data.value);
        }
        catch {}
      })
      .catch(() => {});
    return () => controller.abort();
  });

  const githubLabel = $derived(
    stars === null ? m.landing_github_label() : m.landing_github_stars_label({ stars }),
  );
</script>

<header class="relative z-10 mx-auto mb-7 flex w-full max-w-6xl items-center justify-between sm:mb-10">
  <div class="flex items-center gap-1.5">
    <img src={iconUrl} alt={m.landing_icon_alt()} class="h-9 w-9" />
    <span class="text-lg font-semibold tracking-tight">Enno</span>
  </div>

  <nav class="flex items-center gap-2 font-sans text-xs font-medium">
    {#if navLeading}
      {@render navLeading()}
    {/if}
    {#if showSitesLink}
      <a
        href="./blocklist.html"
        class="rounded-full border border-ink/10 bg-card px-3 py-1.5 text-ink-subtle transition-colors hover:border-ink/20 hover:text-ink"
      >
        {m.landing_blocked_sites()}
      </a>
    {/if}
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener"
      aria-label={githubLabel}
      class="group inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-card px-3 py-1.5 text-ink-subtle transition-colors hover:border-ink/20 hover:text-ink"
    >
      <svg viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true">
        <path
          d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
        />
      </svg>
      <span
        class="inline-flex h-4 w-9 items-center justify-center gap-0.5 rounded-full bg-sheet text-11 leading-none font-semibold tabular-nums opacity-0 transition-opacity duration-300 group-hover:text-ink"
        class:opacity-100={stars !== null}
        aria-hidden={stars === null}
      >
        <Star class="h-2.5 w-2.5 shrink-0" />
        {stars ?? ""}
      </span>
    </a>
  </nav>
</header>
