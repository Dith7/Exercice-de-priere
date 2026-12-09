// pm2 start deploy/ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: "exercice-priere",
      cwd: "/var/www/exercice-priere",
      script: "node_modules/next/dist/bin/next",
      args: "start -H 127.0.0.1 -p 3002",
      env: { NODE_ENV: "production" },
      max_memory_restart: "400M",
    },
  ],
};
