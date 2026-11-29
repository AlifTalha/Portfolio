module.exports = function override(config) {
  config.module.rules.forEach((rule) => {
    if (!rule || !String(rule.loader || "").includes("source-map-loader")) {
      return;
    }

    const mediapipe = /[\\/]@mediapipe[\\/]tasks-vision[\\/]/;
    if (Array.isArray(rule.exclude)) {
      rule.exclude.push(mediapipe);
    } else if (rule.exclude) {
      rule.exclude = [rule.exclude, mediapipe];
    } else {
      rule.exclude = mediapipe;
    }
  });

  return config;
};
