<script lang="ts">
  import type { BlocklistCategoryId } from "../../../extension/src/core/blocklist";
  import { ShieldAlert } from "@lucide/svelte";
  import * as m from "../../../common/i18n/generated/messages.js";
  import { getLocale } from "../../../common/i18n/generated/runtime.js";
  import { categoriesForLocale } from "../../../extension/src/core/blocklist";

  const locale = getLocale();
  const categories = categoriesForLocale(locale);
  const domains = categories.flatMap(category => category.domains);

  // Stagger category sections top-to-bottom like the landing cascade,
  // capped so long blocklists do not push the last sections too far out.
  const sectionDelayClass = (index: number) => `enter-delay-${Math.min(index + 2, 6)}`;

  const CATEGORY_LABELS: Record<BlocklistCategoryId, () => string> = {
    social: m.blocklist_category_social,
    video: m.blocklist_category_video,
    entertainment: m.blocklist_category_entertainment,
    news: m.blocklist_category_news,
    sports: m.blocklist_category_sports,
    communities: m.blocklist_category_communities,
    games: m.blocklist_category_games,
    reading: m.blocklist_category_reading,
  };

  $effect(() => {
    document.documentElement.lang = getLocale();
  });
</script>

<svelte:head>
  <title>{m.meta_blocklist_title()}</title>
  <meta name="description" content={m.meta_blocklist_description({ count: domains.length })} />
</svelte:head>

<!-- Page body rendered inside the persistent App shell, which owns the
     document-level padding and the never-remounted Header (including this
     page's back button via its navLeading snippet). -->
<main class="mx-auto w-full max-w-6xl">

  <div class="mx-auto mb-12 max-w-3xl text-center enter-rise enter-delay-1">
    <h1 class="mb-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
      {m.blocklist_title()}
    </h1>
    <p class="text-base leading-relaxed text-ink-subtle sm:text-lg">
      {m.blocklist_subtitle({ count: domains.length })}
    </p>
  </div>

  {#each categories as category, categoryIndex (category.id)}
    <section class="mb-12 enter-rise {sectionDelayClass(categoryIndex)}">
      <h2
        class="mb-4 font-sans text-xs font-semibold uppercase tracking-0_2em text-ink-subtle"
      >
        {CATEGORY_LABELS[category.id]()}
      </h2>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {#each category.domains as domain (domain)}
          <div
            class="group flex items-center gap-3 rounded-xl border border-ink/10 bg-card px-4 py-2 transition-all hover:border-ink/20 hover:shadow-sm"
          >
            <span
              class="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-sage/10 font-sans text-11 font-bold text-ink-subtle uppercase"
              aria-hidden="true"
            >
              {domain[0]}
            </span>
            <span
              class="font-serif text-15 font-medium tracking-tight text-ink sm:text-base"
            >
              {domain}
            </span>
          </div>
        {/each}
      </div>
    </section>
  {/each}

  <div
    class="flex flex-col items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-sheet p-6 font-sans text-xs text-ink-subtle sm:flex-row enter-rise enter-delay-7"
  >
    <div class="flex items-center gap-3 text-center sm:text-left">
      <ShieldAlert class="mt-0.5 h-6 w-6 shrink-0 self-center text-sage" />
      <div>
        <strong class="block font-serif text-sm font-bold text-ink">
          {m.blocklist_banner_title()}
        </strong>
        <span>
          {m.blocklist_banner_body({ count: domains.length })}
        </span>
      </div>
    </div>
  </div>
</main>
