<template>
  <div class="panel">
    <!-- a selection is on the chart but its credits are still loading -->
    <template v-if="anyLoading">
      <h6 class="text-muted heading">{{ loadingHeading }}</h6>
      <hr class="hr" />
      <p class="text-muted note">Pulling {{ mode === 'movies' ? 'the cast list' : 'the credits' }} from TMDB…</p>
    </template>

    <!-- single selection: best next moves -->
    <template v-else-if="items.length === 1">
      <h6 class="text-muted heading">Best next moves</h6>
      <hr class="hr" />
      <p v-if="movesLoading" class="text-muted note">Scanning filmographies…</p>
      <template v-else-if="moves.length">
        <div v-for="move in moves" :key="move.entity.uid" class="row-card clickable" @click="$emit('add', move.entity)">
          <img v-if="moveImage(move.entity)" :src="moveImage(move.entity)" :class="['avatar', mode === 'movies' ? 'square' : 'circle']" alt="" />
          <span v-else :class="['monogram', mode === 'movies' ? 'square' : 'circle']">{{ initials(move.entity.title || move.entity.name) }}</span>
          <span class="row-text">
            <span class="row-title">+ {{ move.entity.title || move.entity.name }}</span>
            <span class="row-sub text-muted">keeps {{ keepsLabel(move) }}</span>
          </span>
        </div>
        <p class="text-muted hint">Click a suggestion to add it · or search for anything</p>
      </template>
      <p v-else class="text-muted note">No strong next moves found — add any other {{ itemNoun }} to intersect.</p>
    </template>

    <!-- multiple selections with matches -->
    <template v-else-if="shared.length">
      <h6 class="text-muted heading">{{ matchHeading }} · {{ shared.length }}</h6>
      <hr class="hr" />
      <div class="scroll-list">
        <div v-for="(credit, index) in shared" :key="credit.uid" class="row-card match clickable" @click="$emit('pivot', credit)">
          <img v-if="creditImage(credit)" :src="creditImage(credit)" :class="['avatar', mode === 'movies' ? 'circle' : 'square']" alt="" />
          <span v-else :class="['monogram', mode === 'movies' ? 'circle' : 'square', { dim: index > 0 }]">{{ initials(credit.name || credit.title) }}</span>
          <span class="row-text">
            <span class="row-title big">{{ credit.name || credit.title }}</span>
            <span v-if="credit.roles && credit.roles.length" class="row-sub roles">{{ credit.roles.join(' · ') }}</span>
          </span>
        </div>
      </div>
      <p class="text-muted hint">Click {{ mode === 'movies' ? 'an actor' : 'a title' }} to pivot · add another {{ itemNoun }} to narrow</p>
    </template>

    <!-- multiple selections, no match -->
    <template v-else>
      <h6 class="text-muted heading">No shared {{ sharedNoun }}</h6>
      <hr class="hr" />
      <template v-if="rescue">
        <p class="text-muted note">{{ rescue.item.label }} shares no {{ sharedNoun }} with the other{{ items.length > 2 ? 's' : '' }}. Without it, you'd have:</p>
        <div v-for="credit in rescue.kept" :key="credit.uid" class="row-card">
          <img v-if="creditImage(credit)" :src="creditImage(credit)" :class="['avatar', mode === 'movies' ? 'circle' : 'square']" alt="" />
          <span v-else class="monogram" :class="mode === 'movies' ? 'circle' : 'square'">{{ initials(credit.name || credit.title) }}</span>
          <span class="row-text">
            <span class="row-title">{{ credit.name || credit.title }}</span>
          </span>
        </div>
        <button class="btn btn-secondary remove-btn" @click="$emit('remove', rescue.item.uid)">× Remove {{ rescue.item.label }}</button>
      </template>
      <template v-else>
        <p class="text-muted note">These {{ items.length === 2 ? 'two' : items.length }} {{ castsNoun }} never overlap. Try removing one:</p>
        <button v-for="item in items" :key="item.uid" class="btn btn-secondary remove-btn" @click="$emit('remove', item.uid)">× Remove {{ item.label }}</button>
      </template>
    </template>
  </div>
</template>

<script>
  export default {
    name: 'ResultsPanel',
    props: {
      items: {
        type: Array,
        required: true
      },
      shared: {
        type: Array,
        required: true
      },
      mode: {
        type: String,
        required: true
      },
      moves: {
        type: Array,
        required: true
      },
      movesLoading: {
        type: Boolean,
        default: false
      },
      rescue: {
        type: Object,
        default: null
      }
    },
    emits: ['add', 'pivot', 'remove'],
    computed: {
      anyLoading() {
        return this.items.some(item => item.loading);
      },
      loadingHeading() {
        const item = this.items.find(entry => entry.loading);
        return item ? `Adding ${item.label}` : 'Loading';
      },
      itemNoun() {
        return this.mode === 'movies' ? 'title' : 'actor';
      },
      sharedNoun() {
        return this.mode === 'movies' ? 'actors' : 'credits';
      },
      castsNoun() {
        return this.mode === 'movies' ? 'casts' : 'filmographies';
      },
      matchHeading() {
        const count = this.items.length;
        if (this.mode === 'movies') {
          return count === 2 ? 'In both titles' : `In all ${count} titles`;
        }
        return count === 2 ? 'In both filmographies' : `In all ${count} filmographies`;
      }
    },
    methods: {
      initials(name) {
        if (!name) return '?';
        return name.split(' ').filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join('');
      },
      creditImage(credit) {
        const path = this.mode === 'movies' ? credit.profile_path : credit.poster_path;
        return path ? `https://image.tmdb.org/t/p/w185${path}` : '';
      },
      moveImage(entity) {
        const path = this.mode === 'movies' ? entity.poster_path : entity.profile_path;
        return path ? `https://image.tmdb.org/t/p/w185${path}` : '';
      },
      keepsLabel(move) {
        const names = move.keeps.slice(0, 2).join(' + ');
        const extra = move.keeps.length - 2;
        return extra > 0 ? `${names} +${extra}` : names;
      }
    }
  }
</script>

<style scoped>
  .panel {
    flex: 0 0 270px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    min-width: 0;
    padding-top: 14px;
    animation: rail-in 0.5s ease-out 0.85s backwards;
  }
  @keyframes rail-in {
    from {
      opacity: 0;
      transform: translateX(-24px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .panel {
      animation: none;
    }
  }
  .heading {
    margin: 0;
  }
  .note {
    font-size: 12.5px;
    margin: 0;
    line-height: 1.5;
  }
  .row-card {
    display: flex;
    align-items: center;
    gap: 11px;
    background: var(--color-surface);
    border-radius: 8px;
    padding: 8px 11px;
    flex: none;
  }
  .row-card.match {
    padding: 11px;
    box-shadow: inset 0 0 0 1px var(--color-accent-700);
  }
  .row-card.clickable {
    cursor: pointer;
  }
  .row-card.clickable:hover {
    background: color-mix(in srgb, var(--color-accent) 12%, var(--color-surface));
  }
  .monogram {
    width: 36px;
    height: 36px;
    flex: none;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 500;
    background: var(--color-accent-800);
    color: var(--color-accent-100);
  }
  .monogram.dim {
    background: var(--color-neutral-800);
    color: var(--color-neutral-200);
  }
  .monogram.circle {
    border-radius: 50%;
  }
  .monogram.square {
    border-radius: 8px;
    background: var(--color-accent-900);
    color: var(--color-accent-200);
  }
  .avatar {
    width: 36px;
    height: 36px;
    flex: none;
    object-fit: cover;
  }
  .avatar.circle {
    border-radius: 50%;
  }
  .avatar.square {
    border-radius: 8px;
  }
  .row-text {
    min-width: 0;
    display: block;
  }
  .row-title {
    display: block;
    font-size: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row-title.big {
    font-size: 13.5px;
  }
  .row-sub {
    display: block;
    font-size: 11px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row-sub.roles {
    color: var(--color-accent-300);
  }
  .scroll-list {
    display: flex;
    flex-direction: column;
    gap: 11px;
  }
  .hint {
    font-size: 11px;
    margin: auto 0 0;
    padding-top: 11px;
  }
  .remove-btn {
    font-size: 12px;
    justify-content: flex-start;
  }
  .remove-btn:first-of-type {
    margin-top: 4px;
  }
</style>
