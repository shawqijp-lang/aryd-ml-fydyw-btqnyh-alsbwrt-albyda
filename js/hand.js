/**
 * Realistic artist hand holding a dry-erase whiteboard marker.
 * Local origin (0, 0) is the exact nib tip of the marker touching the board.
 */
window.WBHand = (() => {
  function drawHand(ctx, tipX, tipY, opts = {}) {
    const markerColor = opts.markerColor || "#181a1f";
    const scale = opts.scale || 1;
    const tilt = opts.tilt || 0;

    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.scale(scale, scale);
    ctx.rotate(tilt);

    // 1. Soft contact shadow on the whiteboard
    ctx.save();
    ctx.translate(8, 12);
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.filter = "blur(6px)";
    ctx.beginPath();
    ctx.ellipse(95, 92, 92, 46, 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(75, 44);
    ctx.lineTo(66, 56);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Marker nib + collar + white barrel (angled ~34 deg down-right from tip (0,0))
    ctx.save();
    ctx.rotate(0.58);

    // Felt nib
    ctx.fillStyle = markerColor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13, -4.5);
    ctx.lineTo(13, 4.5);
    ctx.closePath();
    ctx.fill();

    // Black/colored cone collar
    const collarGrad = ctx.createLinearGradient(12, -8, 12, 8);
    collarGrad.addColorStop(0, "#3a3e44");
    collarGrad.addColorStop(0.5, "#1f2227");
    collarGrad.addColorStop(1, "#0f1114");
    ctx.fillStyle = collarGrad;
    ctx.beginPath();
    ctx.moveTo(12, -5.5);
    ctx.lineTo(36, -9.5);
    ctx.lineTo(36, 9.5);
    ctx.lineTo(12, 5.5);
    ctx.closePath();
    ctx.fill();

    // White cylindrical marker body
    const bodyGrad = ctx.createLinearGradient(36, -12, 36, 12);
    bodyGrad.addColorStop(0, "#f9fafb");
    bodyGrad.addColorStop(0.45, "#eceef2");
    bodyGrad.addColorStop(0.85, "#cfd4dc");
    bodyGrad.addColorStop(1, "#aeb5bf");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.roundRect(35, -11.5, 138, 23, 4);
    ctx.fill();

    // Color indicator band on barrel
    ctx.fillStyle = markerColor;
    ctx.fillRect(58, -11.5, 10, 23);

    // Subtle label stripe
    ctx.fillStyle = "rgba(40, 46, 56, 0.22)";
    ctx.fillRect(80, -5, 42, 4);

    // Rear colored cap plug
    ctx.fillStyle = markerColor;
    ctx.beginPath();
    ctx.roundRect(166, -12.5, 32, 25, 5);
    ctx.fill();

    ctx.restore();

    // 3. Curled ring & pinky fingers under the marker
    ctx.save();
    const shadowSkin = ctx.createLinearGradient(25, 35, 110, 120);
    shadowSkin.addColorStop(0, "#d79f7d");
    shadowSkin.addColorStop(1, "#b87c5a");

    ctx.fillStyle = shadowSkin;
    ctx.strokeStyle = "rgba(110, 62, 40, 0.35)";
    ctx.lineWidth = 1.4;

    // Middle finger under barrel
    ctx.beginPath();
    ctx.roundRect(28, 30, 56, 26, 13);
    ctx.fill();
    ctx.stroke();

    // Ring finger
    ctx.beginPath();
    ctx.roundRect(42, 49, 54, 24, 12);
    ctx.fill();
    ctx.stroke();

    // Pinky finger
    ctx.beginPath();
    ctx.roundRect(58, 66, 48, 21, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4. Palm, back of hand, and wrist/forearm
    const skinGrad = ctx.createLinearGradient(35, 10, 210, 180);
    skinGrad.addColorStop(0, "#f2c6a7");
    skinGrad.addColorStop(0.45, "#e6ae8b");
    skinGrad.addColorStop(1, "#cf926e");

    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = "rgba(120, 72, 48, 0.32)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(68, 22);
    ctx.quadraticCurveTo(118, 6, 175, 42);
    ctx.quadraticCurveTo(235, 88, 295, 165);
    ctx.lineTo(222, 232);
    ctx.quadraticCurveTo(155, 165, 118, 128);
    ctx.quadraticCurveTo(75, 102, 54, 68);
    ctx.quadraticCurveTo(48, 42, 68, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Index finger resting along top of marker
    const fingerGrad = ctx.createLinearGradient(25, 10, 92, 42);
    fingerGrad.addColorStop(0, "#f5ccb0");
    fingerGrad.addColorStop(0.65, "#e7b08e");
    fingerGrad.addColorStop(1, "#d29672");

    ctx.fillStyle = fingerGrad;
    ctx.beginPath();
    ctx.moveTo(32, 16);
    ctx.quadraticCurveTo(46, 2, 76, 12);
    ctx.quadraticCurveTo(106, 22, 120, 44);
    ctx.quadraticCurveTo(96, 52, 68, 36);
    ctx.quadraticCurveTo(44, 29, 32, 25);
    ctx.quadraticCurveTo(26, 20, 32, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fingernail on index finger
    ctx.fillStyle = "rgba(255, 240, 232, 0.72)";
    ctx.beginPath();
    ctx.ellipse(39, 17, 6.5, 4, 0.48, 0, Math.PI * 2);
    ctx.fill();

    // 6. Thumb pressing on the side of the marker
    const thumbGrad = ctx.createLinearGradient(28, 34, 92, 76);
    thumbGrad.addColorStop(0, "#f4c8ab");
    thumbGrad.addColorStop(1, "#d99e7a");

    ctx.fillStyle = thumbGrad;
    ctx.beginPath();
    ctx.moveTo(34, 34);
    ctx.quadraticCurveTo(56, 28, 86, 48);
    ctx.quadraticCurveTo(110, 66, 98, 88);
    ctx.quadraticCurveTo(72, 82, 54, 62);
    ctx.quadraticCurveTo(32, 48, 34, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle knuckle / skin crease lines
    ctx.strokeStyle = "rgba(130, 78, 52, 0.25)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(64, 17);
    ctx.quadraticCurveTo(68, 22, 65, 26);
    ctx.moveTo(86, 26);
    ctx.quadraticCurveTo(90, 31, 86, 36);
    ctx.moveTo(118, 66);
    ctx.quadraticCurveTo(132, 74, 140, 84);
    ctx.stroke();

    ctx.restore();
  }

  return { drawHand };
})();
