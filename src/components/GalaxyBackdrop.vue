<template>
  <svg viewBox="0 0 1035 240" class="galaxy" font-family="Inter, system-ui, sans-serif" aria-hidden="true">
    <g stroke="#33363f" stroke-width="1">
      <line x1="150" y1="120" x2="330" y2="60"></line><line x1="330" y1="60" x2="520" y2="130"></line><line x1="150" y1="120" x2="290" y2="190"></line>
      <line x1="520" y1="130" x2="700" y2="70"></line><line x1="520" y1="130" x2="680" y2="195"></line><line x1="700" y1="70" x2="880" y2="120"></line>
      <line x1="680" y1="195" x2="880" y2="120"></line><line x1="290" y1="190" x2="520" y2="130"></line><line x1="880" y1="120" x2="960" y2="50"></line>
      <line x1="290" y1="190" x2="430" y2="215"></line><line x1="680" y1="195" x2="820" y2="215"></line>
    </g>
    <g fill="#232532" stroke="#4a4d59">
      <circle v-for="(node, index) in nodes" :key="index" :cx="node.x" :cy="node.y" r="13"></circle>
    </g>
    <g fill="#9397ab" font-size="10" text-anchor="middle">
      <text v-for="(node, index) in nodes" :key="index" :x="node.x" :y="node.y + 26">{{ labels[index] }}</text>
    </g>
  </svg>
</template>

<script>
  const NODES = [
    { x: 150, y: 120 }, { x: 330, y: 60 }, { x: 520, y: 130 }, { x: 700, y: 70 },
    { x: 880, y: 120 }, { x: 290, y: 190 }, { x: 680, y: 195 }, { x: 960, y: 50 },
    { x: 430, y: 215 }, { x: 820, y: 215 }, { x: 90, y: 50 }, { x: 560, y: 35 }
  ];

  const MOVIE_LABELS = ['Odyssey', 'Martian', 'Interstellar', 'Oppenheimer', 'Dune 2', 'NWH', 'Ford v Ferrari', 'Wonka', 'Prada', 'TDKR', "Ocean's 11", 'Little Women'];
  const ACTOR_LABELS = ['Damon', 'Hathaway', 'Chalamet', 'Zendaya', 'Chastain', 'Holland', 'Bale', 'Gosling', 'Stone', 'Robbie', 'Caine', 'Blunt'];

  export default {
    name: 'GalaxyBackdrop',
    props: {
      mode: {
        type: String,
        required: true
      }
    },
    computed: {
      nodes() {
        return NODES;
      },
      labels() {
        return this.mode === 'movies' ? MOVIE_LABELS : ACTOR_LABELS;
      }
    }
  }
</script>

<style scoped>
  .galaxy {
    width: 100%;
    display: block;
    opacity: 0.7;
    margin-top: 11px;
  }
</style>
