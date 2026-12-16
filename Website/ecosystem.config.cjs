// PM2 process file for a Hostinger VPS:  pm2 start ecosystem.config.cjs
// Environment variables are read from .env by the app itself (see README).
module.exports = {
  apps: [
    {
      name: "class-finder",
      cwd: __dirname,
      script: ".next/standalone/server.js",
      node_args: "--env-file=.env",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",
      },
      max_memory_restart: "512M",
    },
  ],
};
