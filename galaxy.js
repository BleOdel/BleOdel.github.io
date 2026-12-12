(() => {
  const galaxy = document.querySelector('.galaxy');
  const toggle = document.querySelector('.galaxy-toggle');
  const canvas = galaxy?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !toggle) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  let visible = !('IntersectionObserver' in window);
  let frame, lastTime, seconds = 0, lastPaint = -1;

  // Positions in the original 1000 × 994 WebP, moving with the artwork.
  const stars = [
    [246,371],[391,210],[605,134],[770,223],[758,326],[837,408],[885,574],
    [742,649],[595,786],[419,849],[253,537],[71,544],[425,619],[588,294],
    [488,230],[688,549],[230,484],[173,499],[514,54],[417,118],[444,91],[715,474]
  ];
  const arms = [
    [[512,492],[514,520],[490,548],[447,561],[395,550],[358,502],[347,440],[358,368],[395,310],[446,274],[489,230],[554,211]],
    [[499,511],[481,499],[475,467],[494,445],[536,431],[582,437],[621,462],[646,508],[651,556],[640,607],[614,657],[575,695],[510,733],[436,757],[369,765]],
    [[498,510],[463,502],[446,479],[449,432],[472,401],[512,372],[556,353],[618,355],[683,367],[726,402],[769,438],[801,498],[819,556],[823,610],[818,668]],
    [[481,492],[496,471],[530,469],[557,490],[567,526],[552,569],[519,599],[467,616],[425,619],[369,645],[306,640],[262,628],[216,609]]
  ];

  // Cache both glow textures so each frame only needs scaled copies.
  function lightSprite(colour) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const pen = tile.getContext('2d');
    const glow = pen.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [radius, alpha] of [[0,1],[.075,.99],[.13,.62],[.27,.36],[.55,.12],[1,0]]) {
      const rgb = radius < .1 ? '242,252,255' : colour;
      glow.addColorStop(radius, 'rgba(' + rgb + ',' + alpha + ')');
    }
    pen.fillStyle = glow;
    pen.fillRect(0, 0, 96, 96);
    return tile;
  }
  const blue = lightSprite('81,196,255');
  const lilac = lightSprite('169,127,255');

  function light(x, y, radius, alpha, sprite) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  }

  // Catmull–Rom interpolation follows the curve through each arm's points.
  function sample(path, progress) {
    const position = progress * (path.length - 1);
    const i = Math.floor(position);
    const f = position - i;
    const a = path[Math.max(0, i - 1)], b = path[i];
    const c = path[i + 1], d = path[Math.min(path.length - 1, i + 2)];
    return [0, 1].map(k => b[k] + .5 * f * (
      c[k] - a[k] + f * (2*a[k] - 5*b[k] + 4*c[k] - d[k] +
      f * (3*(b[k] - c[k]) + d[k] - a[k]))
    ));
  }

  function paint(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    stars.forEach(([x, y], i) => {
      const pulse = (.5 + .5 * Math.cos(t * (.83 + .091 * (i % 7)) + i * 8.72)) ** 4;
      light(x, y, (i < 12 ? 32 : 19) * (1 + .35 * pulse), .04 + .72 * pulse, i % 3 === 2 ? lilac : blue);
    });
    light(503, 496, 122, .19 + .09 * Math.sin(t * .76), blue);
    arms.forEach((arm, j) => {
      for (let i = 0; i < 13; i++) {
        const u = (i * .618034 + j * .233 + t / (14 + j * 2 + i % 4)) % 1;
        const [x, y] = sample(arm, u);
        const fade = Math.sin(Math.PI * u) ** 2;
        const tint = (i + j) % 3 ? blue : lilac;
        const bright = i % 4 === 0;
        if (bright) light(x, y, 44, .29 * fade, tint);
        light(x + 6 * Math.sin(i * 33), y + 7 * Math.cos(i * 13),
          bright ? 17 : 9, fade * (.68 + .29 * Math.sin(2 * t + i)), tint);
      }
    });
  }

  function animate(now) {
    if (lastTime !== undefined) seconds += Math.min(80, now - lastTime) / 1000;
    lastTime = now;
    // One anticlockwise revolution every four minutes. Refresh glows at ~30 fps.
    galaxy.style.transform = 'rotate(' + (-1.5 * seconds) + 'deg)';
    if (seconds - lastPaint >= .031) {
      paint(seconds);
      lastPaint = seconds;
    }
    frame = requestAnimationFrame(animate);
  }

  function update() {
    cancelAnimationFrame(frame);
    lastTime = undefined;
    toggle.hidden = reduced.matches;
    if (reduced.matches) {
      galaxy.style.transform = '';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      seconds = 0;
      lastPaint = -1;
    } else if (!paused && visible && !document.hidden) {
      frame = requestAnimationFrame(animate);
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play galaxy animation' : 'Pause galaxy animation');
    update();
  });
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(galaxy.parentElement);
  }
  update();
})();
