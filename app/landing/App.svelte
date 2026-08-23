<script lang="ts">
  import type { Component } from "svelte";
  import { ArrowLeft } from "@lucide/svelte";
  import * as m from "../common/i18n/generated/messages.js";
  import Header from "./components/Header.svelte";
  import Landing from "./pages/landing/Landing.svelte";

  type Route = "landing" | "blocklist";

  function routeFromPathname(pathname: string): Route {
    return /blocklist\.html$/.test(pathname) ? "blocklist" : "landing";
  }

  // Both .html documents ship this same entry, so the initial route is
  // derived from the URL: direct loads and deep links render standalone,
  // while soft navigation swaps routes in place.
  let route = $state<Route>(routeFromPathname(window.location.pathname));

  // The blocklist body is a separate lazy chunk: its bytes are only fetched
  // when the route is displayed (direct deep link or soft navigation), or
  // warmed early via onPointerOver on links leading here. The promise is
  // cached so repeat visits resolve instantly.
  let blocklistChunk: Promise<Component> | null = null;

  function loadBlocklist(): Promise<Component> {
    blocklistChunk ??= import("./pages/blocklist/BlocklistPage.svelte").then(
      module => module.default,
    );
    return blocklistChunk;
  }

  function linkRoute(anchor: HTMLAnchorElement): Route | null {
    if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download"))
      return null;
    const href = anchor.getAttribute("href");
    if (href === null)
      return null;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin)
      return null;
    return routeFromPathname(url.pathname);
  }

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
    if (!anchor)
      return;
    const next = linkRoute(anchor);
    if (next === null)
      return;
    const currentPathRoute = routeFromPathname(window.location.pathname);
    if (next === currentPathRoute && new URL(anchor.href, window.location.href).pathname === window.location.pathname)
      return;
    event.preventDefault();
    if (next !== route) {
      history.pushState({}, "", anchor.href);
      route = next;
      window.scrollTo({ top: 0 });
    }
  }

  function onPopState() {
    route = routeFromPathname(window.location.pathname);
  }

  // Warm the blocklist chunk while the user is hovering a link that leads
  // to it; by click time it is usually already resident, so the swap is
  // synchronous in practice. Works in every browser - no Speculation Rules
  // required.
  function onPointerOver(event: PointerEvent) {
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a");
    if (anchor && linkRoute(anchor) === "blocklist")
      loadBlocklist();
  }
</script>

<svelte:window onclick={onClick} onpointerover={onPointerOver} onpopstate={onPopState} />

<!-- Persistent shell: the Header lives here for the lifetime of the
     document, so soft navigation between the two routes never unmounts or
     repaints it. Only the page body swaps out below. -->
<div
  class="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col bg-surface p-6 font-serif text-ink selection:bg-sage/20 sm:p-12"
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
    {#await loadBlocklist() then BlocklistPage}
      <BlocklistPage />
    {/await}
  {/if}
</div>
