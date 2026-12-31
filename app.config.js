// GitHub Pages demosu alt yolda yayınlanır (EXPO_BASE_URL=/storyrung); yerelde boş kalır.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
