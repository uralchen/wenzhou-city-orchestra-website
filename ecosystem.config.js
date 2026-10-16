module.exports = {
  apps: [
    {
      name: 'wcso',
      script: 'npm',
      args: 'start',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
