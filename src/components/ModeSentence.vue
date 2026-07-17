<template>
  <div :class="['sentence', hero ? 'hero' : 'compact']">
    <span>Find</span>
    <span class="roller"><span :class="['roll', { alt: isActors }]"><b>actors</b><b>movies</b></span></span>
    <span>in all of these</span>
    <span class="roller"><span :class="['roll roll-rev', { alt: isActors }]"><b>actors</b><b>movies</b></span></span>
    <button class="btn btn-icon swap-btn" aria-label="Swap actors and movies" @click="onSwap">
      <svg :width="hero ? 16 : 13" :height="hero ? 16 : 13" viewBox="0 0 256 256" fill="currentColor" :style="{ transform: `rotate(${turns * 180}deg)` }">
        <path d="M213.66,181.66l-32,32a8,8,0,0,1-11.32-11.32L188.69,184H48a8,8,0,0,1,0-16H188.69l-18.35-18.34a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,213.66,181.66Zm-139.32-64a8,8,0,0,0,11.32-11.32L67.31,88H208a8,8,0,0,0,0-16H67.31L85.66,53.66A8,8,0,0,0,74.34,42.34l-32,32a8,8,0,0,0,0,11.32Z"></path>
      </svg>
    </button>
  </div>
</template>

<script>
  export default {
    name: 'ModeSentence',
    props: {
      mode: {
        type: String,
        required: true
      },
      hero: {
        type: Boolean,
        default: false
      }
    },
    emits: ['swap'],
    data() {
      return {
        turns: 0
      };
    },
    computed: {
      isActors() {
        return this.mode === 'actors';
      }
    },
    methods: {
      onSwap() {
        this.turns += 1;
        this.$emit('swap');
      }
    }
  }
</script>

<style scoped>
  .sentence {
    display: inline-flex;
    align-items: baseline;
    font-weight: 500;
  }
  .sentence.hero {
    gap: 11px;
    font-size: 24px;
  }
  .sentence.compact {
    gap: 8px;
    font-size: 16px;
  }
  .roller {
    display: inline-flex;
    flex-direction: column;
    height: 1.3em;
    overflow: hidden;
    vertical-align: bottom;
  }
  .roll {
    display: flex;
    flex-direction: column;
    transition: transform 0.35s cubic-bezier(0.7, 0, 0.25, 1);
  }
  .roll.alt {
    transform: translateY(-50%);
  }
  .roll-rev {
    transform: translateY(-50%);
    transition-delay: 0.06s;
  }
  .roll-rev.alt {
    transform: translateY(0);
  }
  .roll b {
    font-weight: 500;
    line-height: 1.3;
    color: var(--color-accent);
    border-bottom: 2px solid var(--color-accent-700);
  }
  .swap-btn {
    border-radius: 50%;
    background: var(--color-surface);
    box-shadow: var(--shadow-sm);
    align-self: center;
    color: var(--color-text);
  }
  .sentence.compact .swap-btn {
    width: 28px;
    height: 28px;
  }
  .swap-btn svg {
    transition: transform 0.35s cubic-bezier(0.7, 0, 0.25, 1);
  }
</style>
