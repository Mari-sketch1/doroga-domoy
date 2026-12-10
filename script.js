const trail = document.querySelector(".journey-trail");
const trailContext = trail.getContext("2d");

if (trailContext) {
  trailContext.scale(2, 2);
  const light = trailContext.createLinearGradient(0, 0, 1500, 0);
  light.addColorStop(0, "transparent");
  light.addColorStop(0.15, "#b77b5d");
  light.addColorStop(0.47, "#d59b6f");
  light.addColorStop(0.80, "#ffe0a0");
  light.addColorStop(0.88, "#d38b50");
  light.addColorStop(1, "transparent");

  trailContext.beginPath();
  trailContext.moveTo(0, 82);
  trailContext.bezierCurveTo(59, 66, 96, 53, 145, 52);
  trailContext.bezierCurveTo(328, 41, 381, 102, 504, 73);
  trailContext.bezierCurveTo(575, 55, 619, 46, 675, 53);
  trailContext.bezierCurveTo(781, 62, 800, 92, 988, 51);
  trailContext.bezierCurveTo(1085, 28, 1119, -3, 1226, 11);
  trailContext.bezierCurveTo(1344, 20, 1395, 54, 1500, 90);
  trailContext.strokeStyle = light;
  trailContext.lineWidth = 1.4;
  trailContext.stroke();

  for (const [x, y, bright] of [[145, 52, false], [675, 53, false], [1226, 11, true]]) {
    trailContext.beginPath();
    trailContext.arc(x, y, bright ? 7 : 6, 0, Math.PI * 2);
    trailContext.fillStyle = bright ? "#fff6df" : "#f6c38e";
    trailContext.shadowColor = "#ffb66d";
    trailContext.shadowBlur = bright ? 22 : 0;
    trailContext.fill();
  }
}
