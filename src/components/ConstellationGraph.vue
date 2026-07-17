<template>
  <div :class="['graph-shell', { glow: state !== 'nomatch' }]">
    <svg viewBox="0 0 700 380" font-family="Inter, system-ui, sans-serif">
      <!-- edges -->
      <line v-for="(edge, index) in neutralEdges" :key="'ne' + index" :x1="edge.x1" :y1="edge.y1" :x2="edge.x2" :y2="edge.y2" stroke="#3f424d" stroke-width="1" />
      <line v-for="(edge, index) in accentEdges" :key="'ae' + index" :x1="edge.x1" :y1="edge.y1" :x2="edge.x2" :y2="edge.y2" stroke="#9184d9" stroke-width="1.5" opacity="0.85" />
      <line v-for="(edge, index) in gapLines" :key="'ge' + index" :x1="edge.x1" :y1="edge.y1" :x2="edge.x2" :y2="edge.y2" stroke="#3f424d" stroke-width="1" stroke-dasharray="3 6" />
      <text v-if="state === 'nomatch'" x="350" y="196" text-anchor="middle" fill="#595d6c" font-size="15">∅</text>
      <circle v-if="state === 'hub'" cx="350" cy="190" r="125" fill="none" stroke="#3f424d" stroke-dasharray="2 5" />

      <!-- unshared cast dots -->
      <g v-for="(dot, index) in dots" :key="'d' + index">
        <circle :cx="dot.x" :cy="dot.y" r="3" fill="#595d6c" />
        <text :x="dot.lx" :y="dot.ly" :text-anchor="dot.anchor" fill="#9397ab" font-size="10">{{ dot.label }}</text>
      </g>

      <!-- hub spokes (single selection) -->
      <g v-for="spoke in spokes" :key="'s' + spoke.id" class="clickable" @click="$emit('pivot', spoke.raw)">
        <template v-if="spoke.shape === 'circle'">
          <circle v-if="spoke.tier === 'hi'" :cx="spoke.x" :cy="spoke.y" :r="spoke.r + 7" fill="none" stroke="#9184d9" opacity="0.3" />
          <circle :cx="spoke.x" :cy="spoke.y" :r="spoke.r" :fill="spoke.tier === 'hi' ? '#2b2741' : '#292b31'" :stroke="spoke.stroke" />
          <text :x="spoke.x" :y="spoke.y + 3.5" text-anchor="middle" :fill="spoke.tier === 'low' ? '#9397ab' : '#e7e5fe'" :font-size="spoke.r > 14 ? 9 : 8" font-weight="500">{{ spoke.initials }}</text>
        </template>
        <circle v-else :cx="spoke.x" :cy="spoke.y" r="3" :fill="spoke.tier === 'low' ? '#595d6c' : '#796cbf'" />
        <text :x="spoke.lx" :y="spoke.ly" :text-anchor="spoke.anchor" :fill="spoke.tier === 'low' ? '#9397ab' : '#e9e9ed'" :font-size="spoke.tier === 'hi' ? 11 : 10">{{ spoke.label }}</text>
        <text v-if="spoke.sub" :x="spoke.lx" :y="spoke.sy" :text-anchor="spoke.anchor" fill="#796cbf" font-size="9">{{ spoke.sub }}</text>
      </g>

      <!-- selected items -->
      <g v-for="node in itemNodes" :key="'i' + node.id">
        <template v-if="node.shape === 'rect'">
          <rect :x="node.x - 55" :y="node.y - 23" width="110" height="46" rx="8" fill="#232532" :stroke="node.stroke" />
          <text :x="node.x" :y="node.y - 2" text-anchor="middle" fill="#e9e9ed" font-size="11" font-weight="500">{{ node.label }}</text>
          <text :x="node.x" :y="node.y + 13" text-anchor="middle" fill="#9397ab" font-size="9">{{ node.sub }}</text>
        </template>
        <template v-else>
          <circle v-if="node.hero" :cx="node.x" :cy="node.y" r="33" fill="none" stroke="#9184d9" opacity="0.3" />
          <circle :cx="node.x" :cy="node.y" :r="node.hero ? 26 : 22" fill="#2b2741" stroke="#9184d9" />
          <text :x="node.x" :y="node.y + 4" text-anchor="middle" fill="#e7e5fe" font-size="10" font-weight="500">{{ node.initials }}</text>
          <text :x="node.x" :y="node.y + (node.hero ? 44 : 40)" text-anchor="middle" fill="#e9e9ed" font-size="11">{{ node.label }}</text>
          <text :x="node.x" :y="node.y + (node.hero ? 58 : 54)" text-anchor="middle" fill="#9397ab" font-size="9">{{ node.sub }}</text>
        </template>
      </g>

      <!-- shared entities -->
      <g v-for="shared in sharedNodes" :key="'sh' + shared.id" class="clickable" @click="$emit('pivot', shared.raw)">
        <template v-if="shared.shape === 'circle'">
          <circle :cx="shared.x" :cy="shared.y" :r="shared.r + 7" fill="none" stroke="#9184d9" opacity="0.25" />
          <circle :cx="shared.x" :cy="shared.y" :r="shared.r" fill="#2b2741" stroke="#9184d9" />
          <text :x="shared.x" :y="shared.y + 3.5" text-anchor="middle" fill="#e7e5fe" :font-size="shared.r > 18 ? 10 : 9" font-weight="500">{{ shared.initials }}</text>
        </template>
        <template v-else>
          <rect :x="shared.x - shared.w / 2" :y="shared.y - shared.h / 2" :width="shared.w" :height="shared.h" rx="8" fill="#2b2741" stroke="#9184d9" />
          <text :x="shared.x" :y="shared.y + (shared.sub ? -2 : 3.5)" text-anchor="middle" fill="#e7e5fe" font-size="10" font-weight="500">{{ shared.short }}</text>
          <text v-if="shared.sub" :x="shared.x" :y="shared.y + 12" text-anchor="middle" fill="#9184d9" font-size="8">{{ shared.sub }}</text>
        </template>
        <text v-if="shared.labelY !== null" :x="shared.x" :y="shared.labelY" text-anchor="middle" fill="#e9e9ed" :font-size="shared.smallLabel ? 9.5 : 11">{{ shared.label }}</text>
      </g>

      <text v-if="overflowText" x="350" :y="overflowY" text-anchor="middle" fill="#75798c" font-size="10">{{ overflowText }}</text>
      <text v-if="hubOverflowText" x="688" y="372" text-anchor="end" fill="#75798c" font-size="10">{{ hubOverflowText }}</text>
    </svg>
  </div>
</template>

<script>
  const CX = 350;
  const CY = 190;
  const ANGLE_SETS = { 2: [180, 0], 3: [180, 0, 90], 4: [180, 0, 270, 90] };

  function rad(deg) {
    return (deg * Math.PI) / 180;
  }

  function truncate(text, max) {
    if (!text) return '';
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  }

  function initials(name) {
    if (!name) return '?';
    return name.split(' ').filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join('');
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  export default {
    name: 'ConstellationGraph',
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
      enrich: {
        type: Object,
        default: () => ({})
      }
    },
    emits: ['pivot'],
    computed: {
      state() {
        if (this.items.length === 1) return 'hub';
        return this.shared.length ? 'match' : 'nomatch';
      },
      itemAngles() {
        const count = this.items.length;
        if (count === 1) return [0];
        if (ANGLE_SETS[count]) return ANGLE_SETS[count];
        return this.items.map((item, index) => 180 + (index * 360) / count);
      },
      itemNodes() {
        const isMovies = this.mode === 'movies';
        if (this.state === 'hub') {
          const item = this.items[0];
          if (isMovies) {
            return [{
              id: item.id,
              shape: 'rect',
              x: CX,
              y: CY,
              stroke: '#9184d9',
              label: truncate(item.label, 17),
              sub: `${item.year || '—'} · ${item.credits.length} cast`
            }];
          }
          return [{
            id: item.id,
            shape: 'circle',
            hero: true,
            x: CX,
            y: CY,
            initials: initials(item.label),
            label: truncate(item.label, 20),
            sub: `${item.credits.length} movies`
          }];
        }
        return this.items.map((item, index) => {
          const angle = rad(this.itemAngles[index]);
          const x = CX + 225 * Math.cos(angle);
          const y = CY + 130 * Math.sin(angle);
          if (isMovies) {
            return {
              id: item.id,
              shape: 'rect',
              x,
              y,
              stroke: '#595d6c',
              label: truncate(item.label, 15),
              sub: String(item.year || '')
            };
          }
          return {
            id: item.id,
            shape: 'circle',
            hero: false,
            x,
            y,
            initials: initials(item.label),
            label: truncate(item.label, 18),
            sub: `${item.credits.length} movies`
          };
        });
      },
      hubCredits() {
        if (this.state !== 'hub') return [];
        const item = this.items[0];
        const credits = this.mode === 'movies'
          ? item.credits
          : [...item.credits].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        return credits.slice(0, 8);
      },
      spokes() {
        if (this.state !== 'hub') return [];
        const isMovies = this.mode === 'movies';
        const count = this.hubCredits.length;
        return this.hubCredits.map((credit, index) => {
          const angle = rad(-90 + (index * 360) / Math.max(count, 1));
          const x = CX + 120 * Math.cos(angle);
          const y = CY + 120 * Math.sin(angle);
          const tier = index === 0 ? 'hi' : index < 3 ? 'mid' : 'low';
          const r = tier === 'hi' ? 18 : tier === 'mid' ? 15 : 13;
          const name = credit.name || credit.title || '';
          const label = this.labelPlacement(x, y, isMovies ? r : 4);
          const extra = this.enrich[credit.id];
          return {
            id: credit.id,
            raw: credit,
            shape: isMovies ? 'circle' : 'dot',
            x,
            y,
            r,
            tier,
            stroke: tier === 'hi' ? '#9184d9' : tier === 'mid' ? '#796cbf' : '#595d6c',
            initials: initials(name),
            label: truncate(name, 20),
            lx: label.lx,
            ly: label.ly,
            anchor: label.anchor,
            sub: extra ? `+${extra} movies` : '',
            sy: label.ly + (label.above ? -12 : 12)
          };
        });
      },
      sharedShown() {
        return this.state === 'match' ? this.shared.slice(0, 4) : [];
      },
      sharedNodes() {
        const shown = this.sharedShown;
        if (!shown.length) return [];
        const isMovies = this.mode === 'movies';
        const count = shown.length;
        const big = count <= 2;
        const spacing = big ? 96 : isMovies ? 62 : 56;
        const startY = CY - ((count - 1) * spacing) / 2;
        return shown.map((credit, index) => {
          const y = startY + index * spacing;
          const name = credit.name || credit.title || '';
          if (isMovies) {
            const r = big ? 22 : 16;
            const above = big && index === 0;
            return {
              id: credit.id,
              raw: credit,
              shape: 'circle',
              x: CX,
              y,
              r,
              initials: initials(name),
              label: truncate(name, 18),
              labelY: big ? (above ? y - r - 12 : y + r + 18) : y + r + 13,
              smallLabel: !big
            };
          }
          return {
            id: credit.id,
            raw: credit,
            shape: 'rect',
            x: CX,
            y,
            w: big ? 108 : 98,
            h: big ? 42 : 34,
            short: truncate(name, big ? 15 : 14),
            sub: big && credit.release_date ? String(new Date(credit.release_date).getFullYear()) : '',
            labelY: null
          };
        });
      },
      accentEdges() {
        const edges = [];
        if (this.state === 'hub') {
          this.spokes.forEach(spoke => {
            if (spoke.tier !== 'low') edges.push({ x1: CX, y1: CY, x2: spoke.x, y2: spoke.y });
          });
        } else if (this.state === 'match') {
          this.itemNodes.forEach(item => {
            this.sharedNodes.forEach(shared => {
              edges.push({ x1: item.x, y1: item.y, x2: shared.x, y2: shared.y });
            });
          });
        }
        return edges;
      },
      neutralEdges() {
        const edges = [];
        if (this.state === 'hub') {
          this.spokes.forEach(spoke => {
            if (spoke.tier === 'low') edges.push({ x1: CX, y1: CY, x2: spoke.x, y2: spoke.y });
          });
        }
        this.dots.forEach(dot => {
          edges.push({ x1: dot.ix, y1: dot.iy, x2: dot.x, y2: dot.y });
        });
        return edges;
      },
      gapLines() {
        if (this.state !== 'nomatch') return [];
        return this.itemNodes.map(item => ({
          x1: item.x + (CX - item.x) * 0.34,
          y1: item.y + (CY - item.y) * 0.34,
          x2: item.x + (CX - item.x) * 0.86,
          y2: item.y + (CY - item.y) * 0.86
        }));
      },
      dots() {
        if (this.state === 'hub') return [];
        const sharedIds = new Set(this.shared.map(credit => credit.id));
        const result = [];
        this.items.forEach((item, index) => {
          const node = this.itemNodes[index];
          const awayAngle = this.itemAngles[index];
          const rest = item.credits
            .filter(credit => !sharedIds.has(credit.id))
            .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
            .slice(0, 3);
          rest.forEach((credit, dotIndex) => {
            const angle = rad(awayAngle + (dotIndex - (rest.length - 1) / 2) * 55);
            const x = clamp(node.x + 90 * Math.cos(angle), 40, 660);
            const y = clamp(node.y + 90 * Math.sin(angle), 26, 358);
            const dy = y - node.y;
            // near-horizontal dots sit behind the item node — lift the label above it
            const labelY = dy > 20 ? y + 17 : Math.abs(dy) < 20 ? node.y - 32 : y - 9;
            result.push({
              x,
              y,
              ix: node.x,
              iy: node.y,
              lx: clamp(x, 62, 638),
              ly: clamp(labelY, 12, 374),
              anchor: 'middle',
              label: truncate(credit.name || credit.title || '', 16)
            });
          });
        });
        return result;
      },
      overflowText() {
        const hidden = this.shared.length - this.sharedShown.length;
        if (this.state !== 'match' || hidden <= 0) return '';
        return `+${hidden} more in all`;
      },
      overflowY() {
        const last = this.sharedNodes[this.sharedNodes.length - 1];
        if (!last) return 370;
        return clamp((last.labelY || last.y + 24) + 20, 40, 374);
      },
      hubOverflowText() {
        if (this.state !== 'hub') return '';
        const hidden = this.items[0].credits.length - this.hubCredits.length;
        if (hidden <= 0) return '';
        return this.mode === 'movies' ? `+${hidden} more cast` : `+${hidden} more movies`;
      }
    },
    methods: {
      labelPlacement(x, y, r) {
        const dx = x - CX;
        const dy = y - CY;
        if (Math.abs(dx) > Math.abs(dy)) {
          return dx > 0
            ? { lx: x + r + 8, ly: y + 3, anchor: 'start', above: false }
            : { lx: x - r - 8, ly: y + 3, anchor: 'end', above: false };
        }
        return dy < 0
          ? { lx: x, ly: y - r - 10, anchor: 'middle', above: true }
          : { lx: x, ly: y + r + 16, anchor: 'middle', above: false };
      }
    }
  }
</script>

<style scoped>
  .graph-shell {
    flex: 1;
    min-width: 0;
    border: 1px solid var(--color-neutral-800);
    border-radius: 8px;
  }
  .graph-shell.glow {
    background: radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--color-section-glow) 24%, transparent), transparent 65%);
  }
  .graph-shell svg {
    width: 100%;
    display: block;
  }
  .clickable {
    cursor: pointer;
  }
</style>
