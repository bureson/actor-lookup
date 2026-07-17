const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: '/',
  outputDir: 'dist',
  devServer: {
    // `npm run serve` has no /api — forward to `vercel dev` (port 3000),
    // which hosts the serverless functions from api/
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
});