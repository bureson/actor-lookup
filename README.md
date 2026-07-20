# actor-lookup

## Project setup
```
npm install
```

### Run for development (frontend + api functions)
```
npm start
```
Runs `vercel dev` on http://localhost:3000, which serves the Vue dev server (with hot reload) and the serverless functions in `api/`. Requires a one-time `npx vercel login` and `npx vercel link`; env vars (`MOVIEDB_API_KEY`) are pulled from the linked Vercel project. The script is named `start` because the Vercel CLI refuses to run from a script named `dev`.

### Frontend only (hot reload, port 8080)
```
npm run serve
```
`/api` requests are proxied to port 3000, so `npm start` must be running for the search to work.

### Compiles and minifies for production
```
npm run build
```

### Lints and fixes files
```
npm run lint
```

### Customize configuration

See [Configuration Reference](https://cli.vuejs.org/config/).

See [The Movie DB API](https://developers.themoviedb.org/3/getting-started/introduction)
