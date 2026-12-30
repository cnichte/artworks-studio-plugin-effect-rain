// apps/artworks-studio-plugins-public/artworks-studio-plugin-effect-rain/src/index.ts
var protocolVersion = 1;
var pluginId = "artworks-studio-plugin-effect-rain";
var providerId = "community-scene-rain";
var providers = [{
  id: providerId,
  displayName: "Community Procedural Rain",
  pluginId,
  priority: 100,
  replacesKinds: ["rain"],
  defaults: { intensity: 0.6, speed: 8, size: 0.025, windSensitivity: 0.7 },
  schema: [
    { key: "intensity", label: "Regenintensit\xE4t", type: "number", min: 0, max: 1, step: 0.05 },
    { key: "speed", label: "Fallgeschwindigkeit", type: "number", min: 0, max: 20, step: 0.25 },
    { key: "size", label: "Tropfengr\xF6\xDFe", type: "number", min: 0.01, max: 0.2, step: 5e-3 },
    { key: "windSensitivity", label: "Windempfindlichkeit", type: "number", min: 0, max: 1, step: 0.05 }
  ],
  environmentCells: { cellSize: 1.8, maxCells: 2200, qualityRatios: { low: 0.17, medium: 0.45, high: 1 } }
}];
function createRain(input) {
  if (!input.context || !input.config || !input.instance || !Array.isArray(input.hostData?.environmentCells)) {
    throw new TypeError("Rain generation requires host environment cells");
  }
  const { context, config, instance } = input;
  const segment = context.environmentSegment?.segment ?? {
    ...context.bounds,
    frame: { matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }
  };
  const matrix = segment.frame.matrix;
  const seed = instance.seed ?? 1;
  const intensity = typeof config.intensity === "number" ? Math.max(0, Math.min(1, config.intensity)) : 0.6;
  const speed = typeof config.speed === "number" ? Math.max(0, config.speed) : 8;
  const size = typeof config.size === "number" ? Math.max(0.01, config.size) : 0.025;
  const countLimit = context.qualityLevel === "high" ? 2200 : context.qualityLevel === "medium" ? 1100 : 420;
  const particles = input.hostData.environmentCells.slice(0, countLimit).flatMap((cell, index) => {
    const sample = ((seed ^ Math.imul(index + 1, 73244475)) >>> 0) / 4294967295;
    if (sample > intensity) return [];
    const y = 6 + index % 18 * 0.7;
    return [{
      key: `${instance.instanceId}-rain-${index}`,
      position: [
        matrix[0] * cell.x + matrix[4] * y + matrix[8] * cell.z + matrix[12],
        matrix[1] * cell.x + matrix[5] * y + matrix[9] * cell.z + matrix[13],
        matrix[2] * cell.x + matrix[6] * y + matrix[10] * cell.z + matrix[14]
      ],
      velocity: [0.12, -speed, 0],
      size,
      color: "#90b7c6",
      opacity: 0.62
    }];
  });
  const windSensitivity = typeof config.windSensitivity === "number" ? config.windSensitivity : 0.7;
  return { kind: "rain", particles, intensity, volume: { width: segment.width, height: 18, depth: segment.depth }, windSensitivity };
}
var src_default = {
  evaluate(input) {
    if (input.protocolVersion !== protocolVersion) throw new TypeError("Invalid rain sandbox request");
    if (input.operation === "describe-scene-effects") {
      if (input.pluginId !== pluginId) throw new TypeError("Invalid rain sandbox plugin id");
      return { protocolVersion, providers };
    }
    if (input.operation !== "scene-effects" || input.providerId !== providerId) {
      throw new TypeError("Unsupported rain sandbox operation");
    }
    return { protocolVersion, effects: [createRain(input)] };
  }
};
export {
  src_default as default
};
