<script lang="ts">
  import { Clock, Funnel, Hand, Lock, Puzzle, Target } from "@lucide/svelte";
  import * as m from "../../../common/i18n/generated/messages.js";
  import { getLocale } from "../../../common/i18n/generated/runtime.js";
  import { domainsForLocale } from "../../../extension/src/core/blocklist";
  import Header from "../../components/Header.svelte";

  const STORE_URL = import.meta.env.VITE_STORE_URL;
  const FIREFOX_URL = import.meta.env.VITE_FIREFOX_URL;
  const TAGS = ["Reddit", "YouTube", "X", "Instagram"] as const;

  // The store link is conditional: Firefox visitors get the AMO listing,
  // Chromium visitors get the Chrome Web Store listing, and everyone else
  // sees a plain availability note instead of a dead button.
  const isFirefox = /Firefox\//i.test(navigator.userAgent);
  const isChrome = !isFirefox && /Chrome\//i.test(navigator.userAgent);
  const blockedCount = domainsForLocale(getLocale()).length;

  $effect(() => {
    document.documentElement.lang = getLocale();
  });
</script>

<svelte:head>
  <title>{m.meta_landing_title()}</title>
  <meta name="description" content={m.meta_landing_description()} />
  <meta property="og:title" content={m.landing_headline()} />
  <meta property="og:description" content={m.meta_landing_description()} />
  <meta name="twitter:title" content={m.landing_headline()} />
  <meta name="twitter:description" content={m.meta_landing_description()} />
  <script type="application/ld+json">
    {JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Enno",
    operatingSystem: "Chrome",
    description: m.meta_landing_description(),
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    })}
  </script>
</svelte:head>

<div class="w-full">
  <div
    class="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-between p-6 font-serif text-ink sm:p-12 selection:bg-sage/20"
  >
    <div class="enter-rise">
      <Header />
    </div>

    <main class="z-10 mx-auto my-6 flex w-full flex-1 flex-col items-center justify-center text-center">
      <div class="mb-6 inline-flex items-center gap-2 enter-rise">
        <Target class="h-3.5 w-3.5 text-ink-subtle" />
        <span class="font-sans text-11 font-semibold uppercase tracking-0_2em text-ink-subtle">
          {m.landing_badge()}
        </span>
      </div>

      <h1
        class="mx-auto mb-5 max-w-5xl text-4xl font-bold tracking-tight leading-1_1 text-ink-strong sm:text-6xl md:text-7xl enter-rise enter-delay-1"
      >
        {m.landing_headline()}
      </h1>

      <p
        class="mx-auto mb-8 max-w-3xl text-base leading-relaxed text-ink-body font-serif sm:text-lg md:text-xl enter-rise enter-delay-2"
      >
        {m.landing_subtitle()}
      </p>

      <div class="mb-8 flex flex-col items-center gap-4 font-sans enter-rise enter-delay-3">
        {#if isFirefox}
          <a
            id="add-to-firefox-cta"
            href={FIREFOX_URL}
            target="_blank"
            rel="noopener"
            class="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-cta px-7 py-3.5 font-serif text-sm font-medium text-cta-fg shadow-sm transition-transform sm:text-base hover:bg-cta-hover active:scale-95"
          >
            <Puzzle class="h-4 w-4" />
            <span>{m.landing_add_firefox()}</span>
          </a>
        {:else if isChrome}
          <a
            id="add-to-chrome-cta"
            href={STORE_URL}
            target="_blank"
            rel="noopener"
            class="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-cta px-7 py-3.5 font-serif text-sm font-medium text-cta-fg shadow-sm transition-transform sm:text-base hover:bg-cta-hover active:scale-95"
          >
            <Puzzle class="h-4 w-4" />
            <span>{m.landing_add_chrome()}</span>
          </a>
        {:else}
          <p class="text-xs font-semibold uppercase tracking-widest text-ink-subtle">
            {m.landing_only_available()}
          </p>
        {/if}

        <span class="text-xs font-semibold uppercase tracking-widest text-ink-subtle">
          {m.landing_free_open_source()}
        </span>
      </div>

      <div class="grid w-full grid-cols-1 gap-2 text-left font-serif sm:grid-cols-4">
        <div
          class="rounded-2xl border border-ink/10 bg-card px-5 py-4 shadow-2xs transition-all hover:border-ink/20 enter-rise enter-delay-4"
        >
          <div class="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-sage/15 text-sage">
            <Clock class="h-4 w-4" />
          </div>
          <h2 class="mb-1.5 text-sm font-bold text-ink">
            {m.landing_card_1_title()}
          </h2>
          <p class="text-sm leading-relaxed text-ink-body-soft">
            {m.landing_card_1_body()}
          </p>
        </div>

        <div
          class="rounded-2xl border border-ink/10 bg-card px-5 py-4 shadow-2xs transition-all hover:border-ink/20 enter-rise enter-delay-5"
        >
          <div class="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-lavender/20 text-lavender">
            <Hand class="h-4 w-4" />
          </div>
          <h2 class="mb-1.5 text-sm font-bold text-ink">
            {m.landing_card_2_title()}
          </h2>
          <p class="text-sm leading-relaxed text-ink-body-soft">
            {m.landing_card_2_body()}
          </p>
        </div>

        <div
          class="rounded-2xl border border-ink/10 bg-card px-5 py-4 shadow-2xs transition-all hover:border-ink/20 enter-rise enter-delay-6"
        >
          <div class="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-terracotta/20 text-terracotta">
            <Lock class="h-4 w-4" />
          </div>
          <h2 class="mb-1.5 text-sm font-bold text-ink">
            {m.landing_card_3_title()}
          </h2>
          <p class="text-sm leading-relaxed text-ink-body-soft">
            {m.landing_card_3_body()}
          </p>
        </div>

        <div
          class="rounded-2xl border border-ink/10 bg-card px-5 py-4 shadow-2xs transition-all hover:border-ink/20 enter-rise enter-delay-7"
        >
          <div class="mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-terracotta/20">
            <Funnel class="h-4 w-4 text-ink" />
          </div>
          <h2 class="mb-1.5 text-sm font-bold text-ink">
            {m.landing_card_4_title()}
          </h2>
          <div class="mb-3 flex flex-wrap gap-1.5 font-sans">
            {#each TAGS as tag (tag)}
              <span class="rounded-full border border-ink/15 bg-surface-tint px-3 py-1 text-sm text-ink">
                {tag}
              </span>
            {/each}
          </div>

          <a
            href="./blocklist.html"
            class="flex items-center gap-1 font-sans text-xs font-medium text-ink-link transition-colors hover:text-ink"
          >
            <span>{m.landing_view_all_sites({ count: blockedCount })}</span>
          </a>
        </div>

      </div>
    </main>

    <footer
      class="z-10 mx-auto flex w-full max-w-6xl items-center justify-center pt-12 font-sans text-xs text-ink-cool enter-rise enter-delay-7"
    >
      <span>{m.landing_copyright()}</span>
    </footer>
  </div>
</div>
