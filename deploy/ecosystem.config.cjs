module.exports = {
  apps: [
    {
      name: 'genioplay-portal-api',
      script: 'apps/api/dist/main.js',
      cwd: '/var/www/genioplay-portal',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '220M',
      env: {
        NODE_ENV: 'production',
        API_HOST: '127.0.0.1',
        API_PORT: '3251',
        COOKIE_SECURE: 'true'
      }
    },
    {
      name: 'genioplay-portal-web',
      script: 'apps/web/node_modules/next/dist/bin/next',
      args: 'start -H 127.0.0.1 -p 3250',
      cwd: '/var/www/genioplay-portal/apps/web',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '260M',
      env: {
        NODE_ENV: 'production',
        API_INTERNAL_URL: 'http://127.0.0.1:3251'
      }
    }
  ]
};
