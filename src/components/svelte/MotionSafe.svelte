<script lang="ts">
  import type { Snippet } from "svelte";
  import { MediaQuery } from "svelte/reactivity";

  let {
    children,
    fallback,
  }: {
    children: Snippet;
    fallback?: Snippet;
  } = $props();

  const motionSafeMatcher = new MediaQuery(
    "(prefers-reduced-motion: no-preference)",
  );
</script>

{#if motionSafeMatcher.current}
  {@render children()}
{:else}
  {#if fallback}
    {@render fallback()}
  {/if}
{/if}
