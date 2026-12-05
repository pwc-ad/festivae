<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import CopyText from "./CopyText.svelte";

  interface Props extends HTMLButtonAttributes {
    class: string;
    children: Snippet;
  }

  const { class: className, children, ...rest }: Props = $props();
</script>

<CopyText copy="festivae.x.2026" class={className} {...rest}>
  {#snippet header()}
    ¡Hacenos tu aporte!
  {/snippet}
  {#snippet content()}
    <p>Se copió nuestro alias (festivae.mp) al portapapeles.</p>
  {/snippet}
  {@render children()}
</CopyText>
