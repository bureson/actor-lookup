<template>
  <div class="cast-finder">
    <!-- landing (nothing selected) -->
    <template v-if="isLanding">
      <div class="top-row">
        <span class="logo">
          <svg width="18" height="18" viewBox="0 0 256 256" fill="var(--color-accent)"><path d="M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104Z"></path></svg>
          Cast Finder
        </span>
      </div>
      <div class="hero">
        <ModeSentence :mode="mode" hero @swap="swapMode" />
        <p class="text-muted tagline">Search the whole TMDB catalogue — add several to see who connects them</p>
        <SearchBar
          v-model="search"
          hero
          :placeholder="placeholder"
          :results="displayResults"
          :loading="loading"
          @select="onSelectResult"
        />
        <div class="try-row">
          <span class="text-muted try-label">Try:</span>
          <button v-for="pair in tryPairs" :key="pair.label" class="btn btn-secondary try-btn" @click="runTry(pair)">{{ pair.label }}</button>
        </div>
      </div>
      <GalaxyBackdrop :mode="mode" />
    </template>

    <!-- active (one or more selected) -->
    <template v-else>
      <div class="header-row">
        <span class="logo">
          <svg width="18" height="18" viewBox="0 0 256 256" fill="var(--color-accent)"><path d="M216,104H102.09L210,75.51a8,8,0,0,0,5.68-9.84l-8.16-30a15.93,15.93,0,0,0-19.42-11.13L35.81,64.74a15.75,15.75,0,0,0-9.7,7.4,15.51,15.51,0,0,0-1.55,12L32,111.56c0,.14,0,.29,0,.44v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V112A8,8,0,0,0,216,104Z"></path></svg>
          Cast Finder
        </span>
        <ModeSentence class="header-sentence" :mode="mode" @swap="swapMode" />
      </div>

      <SearchBar
        v-model="search"
        :placeholder="placeholder"
        :results="displayResults"
        :loading="loading"
        @select="onSelectResult"
      />

      <div class="tag-row">
        <span
          v-for="item in selections"
          :key="item.id"
          :class="['tag', breakingIds.includes(item.id) ? 'tag-neutral breaking' : 'tag-accent', 'chip']"
        >
          {{ chipLabel(item) }}
          <button class="chip-x" :aria-label="`Remove ${item.label}`" @click="removeItem(item.id)">×</button>
        </span>
      </div>

      <div class="content-row">
        <ConstellationGraph
          :items="selections"
          :shared="sharedList"
          :mode="mode"
          :enrich="enrich"
          @pivot="pivot"
        />
        <ResultsPanel
          :items="selections"
          :shared="sharedList"
          :mode="mode"
          :moves="moves"
          :moves-loading="movesLoading"
          :rescue="rescue"
          @add="addEntity"
          @pivot="pivot"
          @remove="removeItem"
        />
      </div>
    </template>
  </div>
</template>

<script>
  import invokeFunction from '../helper/invokeFunction';

  import ConstellationGraph from './ConstellationGraph.vue';
  import GalaxyBackdrop from './GalaxyBackdrop.vue';
  import ModeSentence from './ModeSentence.vue';
  import ResultsPanel from './ResultsPanel.vue';
  import SearchBar from './SearchBar.vue';

  const movieCastCache = new Map();
  const personCreditsCache = new Map();

  const TRY_PAIRS = {
    movies: [
      { label: 'Interstellar + The Martian', queries: ['Interstellar', 'The Martian'] },
      { label: 'Oppenheimer + The Dark Knight Rises', queries: ['Oppenheimer', 'The Dark Knight Rises'] }
    ],
    actors: [
      { label: 'Matt Damon + Anne Hathaway', queries: ['Matt Damon', 'Anne Hathaway'] },
      { label: 'Ryan Gosling + Emma Stone', queries: ['Ryan Gosling', 'Emma Stone'] }
    ]
  };

  export default {
    name: 'CastFinder',
    components: {
      ConstellationGraph,
      GalaxyBackdrop,
      ModeSentence,
      ResultsPanel,
      SearchBar
    },
    data() {
      return {
        mode: 'movies',
        selections: [],
        search: '',
        rawResults: [],
        pending: 0,
        searchTimeout: null,
        moves: [],
        movesLoading: false,
        movesToken: 0,
        enrich: {}
      };
    },
    computed: {
      isLanding() {
        return this.selections.length === 0;
      },
      loading() {
        return this.pending > 0;
      },
      placeholder() {
        const noun = this.mode === 'movies' ? 'movie' : 'actor';
        if (this.selections.length === 0) {
          return this.mode === 'movies' ? 'Start typing a movie title…' : 'Start typing an actor name…';
        }
        if (this.selections.length === 1) {
          return `Add a second ${noun} to intersect…`;
        }
        return `Add a ${noun}…`;
      },
      tryPairs() {
        return TRY_PAIRS[this.mode];
      },
      displayResults() {
        if (this.mode === 'movies') {
          return this.rawResults
            .filter(movie => movie.poster_path)
            .slice(0, 8)
            .map(movie => ({
              id: movie.id,
              label: movie.title || movie.original_title,
              sub: movie.release_date ? String(new Date(movie.release_date).getFullYear()) : '',
              img: `https://image.tmdb.org/t/p/w92${movie.poster_path}`,
              shape: 'square',
              raw: movie
            }));
        }
        return this.rawResults
          .filter(person => person.profile_path)
          .slice(0, 8)
          .map(person => ({
            id: person.id,
            label: person.name,
            sub: (person.known_for || []).map(entry => entry.title || entry.name).filter(Boolean).slice(0, 2).join(', '),
            img: `https://image.tmdb.org/t/p/w92${person.profile_path}`,
            shape: 'circle',
            raw: person
          }));
      },
      sharedList() {
        if (this.selections.length < 2) return [];
        const [first, ...rest] = this.selections;
        return first.credits
          .filter(credit => rest.every(item => item.credits.some(other => other.id === credit.id)))
          .map(credit => ({
            ...credit,
            roles: this.selections
              .map(item => {
                const match = item.credits.find(other => other.id === credit.id);
                return match && match.character;
              })
              .filter(Boolean)
          }))
          .sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      },
      breakingIds() {
        if (this.selections.length < 3 || this.sharedList.length) return [];
        return this.selections
          .filter(item => this.sharedWithout(item.id).length > 0)
          .map(item => item.id);
      },
      rescue() {
        if (!this.breakingIds.length) return null;
        const item = this.selections.find(entry => entry.id === this.breakingIds[0]);
        const kept = this.sharedWithout(item.id)
          .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
          .slice(0, 2);
        return { item, kept };
      }
    },
    watch: {
      search(value) {
        if (this.searchTimeout) {
          clearTimeout(this.searchTimeout);
          this.searchTimeout = null;
        }
        if (!value.trim()) {
          this.rawResults = [];
          return;
        }
        this.searchTimeout = setTimeout(() => this.runSearch(value.trim()), 400);
      },
      selections: {
        handler() {
          this.refreshMoves();
        },
        deep: false
      }
    },
    methods: {
      chipLabel(item) {
        const base = this.mode === 'movies' && item.year ? `${item.label} (${item.year})` : item.label;
        return this.breakingIds.includes(item.id) ? `${base} — breaks the match` : base;
      },
      sharedWithout(excludeId) {
        const others = this.selections.filter(item => item.id !== excludeId);
        if (others.length < 2) return [];
        const [first, ...rest] = others;
        return first.credits.filter(credit => rest.every(item => item.credits.some(other => other.id === credit.id)));
      },
      async runSearch(query) {
        const functionName = this.mode === 'movies' ? 'searchMovie' : 'searchCast';
        this.pending += 1;
        try {
          const response = await invokeFunction(functionName, { search: query });
          if (this.search.trim() === query) {
            this.rawResults = response.data.results || [];
          }
        } catch (error) {
          console.error(error);
        } finally {
          this.pending -= 1;
        }
      },
      fetchMovieCast(movieId) {
        if (!movieCastCache.has(movieId)) {
          const promise = invokeFunction('getCastForMovieId', { movieId }).then(response => response.data.cast || []);
          promise.catch(() => movieCastCache.delete(movieId));
          movieCastCache.set(movieId, promise);
        }
        return movieCastCache.get(movieId);
      },
      fetchPersonCredits(personId) {
        if (!personCreditsCache.has(personId)) {
          const promise = invokeFunction('getMovieForPersonId', { personId }).then(response => response.data.cast || []);
          promise.catch(() => personCreditsCache.delete(personId));
          personCreditsCache.set(personId, promise);
        }
        return personCreditsCache.get(personId);
      },
      onSelectResult(result) {
        this.addEntity(result.raw);
      },
      async addEntity(raw) {
        if (this.selections.some(item => item.id === raw.id)) return;
        this.pending += 1;
        try {
          if (this.mode === 'movies') {
            const cast = await this.fetchMovieCast(raw.id);
            this.selections = [...this.selections, {
              id: raw.id,
              label: raw.title || raw.original_title,
              year: raw.release_date ? new Date(raw.release_date).getFullYear() : '',
              popularity: raw.popularity,
              credits: cast.filter(credit => credit.profile_path)
            }];
          } else {
            const movies = await this.fetchPersonCredits(raw.id);
            this.selections = [...this.selections, {
              id: raw.id,
              label: raw.name,
              popularity: raw.popularity,
              credits: movies.filter(credit => credit.poster_path && !(credit.genre_ids || []).includes(99))
            }];
          }
          this.resetSearch();
        } catch (error) {
          console.error(error);
        } finally {
          this.pending -= 1;
        }
      },
      removeItem(id) {
        this.selections = this.selections.filter(item => item.id !== id);
      },
      resetSearch() {
        this.search = '';
        this.rawResults = [];
      },
      swapMode() {
        this.mode = this.mode === 'movies' ? 'actors' : 'movies';
        this.selections = [];
        this.resetSearch();
      },
      async pivot(credit) {
        this.mode = this.mode === 'movies' ? 'actors' : 'movies';
        this.selections = [];
        this.resetSearch();
        await this.addEntity(credit);
      },
      async runTry(pair) {
        this.pending += 1;
        try {
          for (const query of pair.queries) {
            const functionName = this.mode === 'movies' ? 'searchMovie' : 'searchCast';
            const response = await invokeFunction(functionName, { search: query });
            const hit = (response.data.results || []).find(result =>
              this.mode === 'movies' ? result.poster_path : result.profile_path
            );
            if (hit) await this.addEntity(hit);
          }
        } catch (error) {
          console.error(error);
        } finally {
          this.pending -= 1;
        }
      },
      async refreshMoves() {
        const token = ++this.movesToken;
        if (this.selections.length !== 1) {
          this.moves = [];
          this.movesLoading = false;
          this.enrich = {};
          return;
        }
        const item = this.selections[0];
        this.movesLoading = true;
        this.moves = [];
        this.enrich = {};
        try {
          const aggregate = new Map();
          if (this.mode === 'movies') {
            const top = item.credits.slice(0, 6);
            const lists = await Promise.all(top.map(person => this.fetchPersonCredits(person.id)));
            if (token !== this.movesToken) return;
            const enrich = {};
            top.forEach((person, index) => {
              const movies = lists[index].filter(movie =>
                movie.poster_path && movie.id !== item.id && !(movie.genre_ids || []).includes(99)
              );
              enrich[person.id] = movies.length;
              movies.forEach(movie => {
                const entry = aggregate.get(movie.id) || { entity: movie, keeps: [] };
                if (!entry.keeps.includes(person.name)) entry.keeps.push(person.name);
                aggregate.set(movie.id, entry);
              });
            });
            this.enrich = enrich;
          } else {
            const top = [...item.credits].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 4);
            const lists = await Promise.all(top.map(movie => this.fetchMovieCast(movie.id)));
            if (token !== this.movesToken) return;
            top.forEach((movie, index) => {
              lists[index]
                .filter(person => person.profile_path && person.id !== item.id)
                .slice(0, 12)
                .forEach(person => {
                  const entry = aggregate.get(person.id) || { entity: person, keeps: [] };
                  const title = movie.title || movie.original_title;
                  if (!entry.keeps.includes(title)) entry.keeps.push(title);
                  aggregate.set(person.id, entry);
                });
            });
          }
          this.moves = [...aggregate.values()]
            .filter(entry => !this.selections.some(selected => selected.id === entry.entity.id))
            .sort((a, b) => b.keeps.length - a.keeps.length || (b.entity.popularity || 0) - (a.entity.popularity || 0))
            .slice(0, 3);
        } catch (error) {
          console.error(error);
        } finally {
          if (token === this.movesToken) this.movesLoading = false;
        }
      }
    }
  }
</script>

<style scoped>
  .cast-finder {
    max-width: 1080px;
    margin: 0 auto;
    padding: 17px 22px 22px;
  }
  .logo {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 17px;
    font-weight: 500;
  }
  .top-row {
    display: flex;
    align-items: center;
    margin-bottom: 28px;
  }
  .hero {
    max-width: 620px;
    margin: 0 auto;
    text-align: center;
  }
  .hero .tagline {
    font-size: 13px;
    margin: 8px 0 17px;
  }
  .try-row {
    display: flex;
    justify-content: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 11px;
  }
  .try-label {
    font-size: 12px;
    align-self: center;
  }
  .try-btn {
    font-size: 12px;
    white-space: nowrap;
  }
  .header-row {
    display: flex;
    align-items: center;
    gap: 17px;
    margin-bottom: 17px;
    flex-wrap: wrap;
  }
  .header-sentence {
    margin-left: auto;
  }
  .tag-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin: 8px 0 17px;
  }
  .chip {
    gap: 6px;
    white-space: nowrap;
  }
  .chip.breaking {
    box-shadow: inset 0 0 0 1px var(--color-neutral-600);
  }
  .chip-x {
    border: 0;
    background: transparent;
    color: inherit;
    opacity: 0.6;
    cursor: pointer;
    font-size: 12px;
    padding: 0;
    line-height: 1;
  }
  .chip-x:hover {
    opacity: 1;
  }
  .content-row {
    display: flex;
    gap: 22px;
    align-items: stretch;
  }
  @media (max-width: 860px) {
    .content-row {
      flex-direction: column;
    }
    .content-row :deep(.panel) {
      flex: none;
    }
    .header-sentence {
      margin-left: 0;
    }
  }
</style>
