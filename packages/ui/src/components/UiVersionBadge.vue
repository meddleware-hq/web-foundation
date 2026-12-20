<script setup lang="ts">
// What a person is looking at: the app's version, the network, and, for an app that talks to an on-chain package, which generation and version of that package and its id
// (copyable, and a link to the explorer when the caller gives one). It is display only: the caller reads the values (the app's package.json, the client's generated
// deployment record) and this component prints them, so it holds no chain logic. Meant for the `footer-note` slot of AppToolShell.
import CopyableAddress from './CopyableAddress.vue'
import ExplorerLink from './ExplorerLink.vue'

/** The on-chain package the app uses, as the client's generated deployment record states it. */
export interface VersionBadgeChain {
  /** Which publication of the package this is (1 for the first; a new generation is a republish under a new package id). */
  generation: number
  /** The package's own version number on chain (1 for the first publish, one more for each upgrade of the same package id). */
  version: number
  /** The package id the app calls. */
  packageId: string
  /** The Sui CLI that built it, when the record states it (for example `1.85.2`). */
  toolchain?: string
  /** A block-explorer URL for the package id; without it the id is copyable but not a link. */
  explorerUrl?: string
}

defineProps<{
  /** The app's own version (its package.json `version`). */
  appVersion: string
  /** The network the app is connected to (for example `testnet`); omitted when not known. */
  network?: string
  /** The on-chain package the app uses; omitted for an app that has none. */
  chain?: VersionBadgeChain
}>()
// Template: a description list (native elements, no ARIA): each fact is a term and its value, and the list wraps at a large text size.
</script>

<template>
  <dl class="mw-vb">
    <div class="mw-vb__item">
      <dt>Version</dt>
      <dd>{{ appVersion }}</dd>
    </div>
    <div v-if="network" class="mw-vb__item">
      <dt>Network</dt>
      <dd>{{ network }}</dd>
    </div>
    <template v-if="chain">
      <div class="mw-vb__item">
        <dt>On-chain generation</dt>
        <dd>{{ chain.generation }} (version {{ chain.version }}<template v-if="chain.toolchain">, built with Sui {{ chain.toolchain }}</template>)</dd>
      </div>
      <div class="mw-vb__item">
        <dt>Package</dt>
        <dd>
          <CopyableAddress :address="chain.packageId" label="Copy the package id">
            <ExplorerLink v-if="chain.explorerUrl" :href="chain.explorerUrl" :value="chain.packageId" />
          </CopyableAddress>
        </dd>
      </div>
    </template>
  </dl>
</template>

<style scoped>
/* A wrapping row of facts: at a large text size they stack instead of running off the screen. */
.mw-vb {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2xs) var(--space-sm);
  margin: 0;
  font-size: var(--font-size-sm);
}
/* One fact: the term and its value side by side, wrapping together when they must. */
.mw-vb__item {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3xs);
  align-items: baseline;
}
/* The term is the quiet part (the muted colour, with no generated colon: a static `content` is not read reliably); the value keeps the body colour. */
.mw-vb dt {
  color: var(--muted);
}
.mw-vb dd {
  margin: 0;
}
</style>
