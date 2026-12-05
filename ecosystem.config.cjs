module.exports = {
  apps: [
    {
      name: 'sensus121',
      cwd: '/var/www/sensus121',
      script: 'server/src/index.ts',
      interpreter: 'bun',
      env: {
        NODE_ENV: 'production',
        PORT: 4000,
        AUTO_RECONNECT: 'true'
      },
      autorestart: true,
      restart_delay: 3000,
      max_restarts: 10,
      time: true
    }
  ]
};
