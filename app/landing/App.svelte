<script lang="ts">
  import { ArrowLeft } from "@lucide/svelte";
  import * as m from "../common/i18n/generated/messages.js";
  import Header from "./components/Header.svelte";
  import BlocklistPage from "./pages/blocklist/BlocklistPage.svelte";
  import Landing from "./pages/landing/Landing.svelte";

  type Route = "landing" | "blocklist";

  function routeFromPathname(pathname: string): Route {
    return /blocklist\.html$/.test(pathname) ? "blocklist" : "landing";
  }

  // Both .html documents ship this same entry, so the initial route is
  // derived from the URL: direct loads and deep links render standalone,
  // while soft navigation swaps routes in place.
  let route = $state<Route>(routeFromPathname(window.location.pathname));

  function onClick(event: MouseEvent) {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) {
      return;
    }
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a");
    if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download"))
      return;
    const href = anchor.getAttribute("href");
    if (href === null)
      return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin)
      return;
    const next = routeFromPathname(url.pathname);
    const currentPathRoute = routeFromPathname(window.location.pathname);
    if (next === currentPathRoute && url.pathname === window.location.pathname)
      return;
    event.preventDefault();
    if (next !== route) {
      history.pushState({}, "", url);
      route = next;
      window.scrollTo({ top: 0 });
    }
  }

  function onPopState() {
    route = routeFromPathname(window.location.pathname);
  }
</script>

<svelte:window onclick={onClick} onpopstate={onPopState} />

<!-- Persistent shell: the Header lives here for the lifetime of the
     document, so soft navigation between the two routes never unmounts or
     repaints it. Only the page body swaps out below. -->
<div
  class="relative flex min-h-screen flex-col bg-surface p-6 font-serif text-ink selection:bg-sage/20 sm:p-12"
>
  <Header showSitesLink={route === "landing"}>
    {#snippet navLeading()}
      {#if route === "blocklist"}
        <a
          href="./"
          class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/10 bg-card px-3.5 py-1.5 font-sans text-xs uppercase tracking-widest text-ink-subtle transition-colors hover:border-ink/20 hover:text-ink"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span>{m.blocklist_back()}</span>
        </a>
      {/if}
    {/snippet}
  </Header>

  {#if route === "landing"}
    <Landing />
  {:else}
    <BlocklistPage />
  {/if}
</div>
