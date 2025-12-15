<template>
  <div class="page p5-page">
    <div class="shirt-container">
      <img ref="shirtImg" src="/whitetshirt.png" alt="Camiseta blanca" class="shirt-img" />
      <div ref="sketchWrapper" class="sketch-wrapper"></div>
    </div>

    <div class="controls">
      <div class="palette">
        <!-- 16 color swatches in rows of 8 -->
        <div class="swatches-grid">
          <button v-for="(c, i) in swatches" :key="i" class="swatch" :class="{selected: color.toLowerCase() === c.toLowerCase()}" :style="{background: c}" @click="color = c" :title="c"></button>
        </div>
      </div>

      <div class="mask-toggle">
        <label style="font-weight:600"><input type="checkbox" v-model="showMask" /> Mostrar máscara</label>
      </div>

      <div class="size">
        <label>Tamaño:</label>
        <input type="range" min="1" max="64" v-model.number="size" />
        <span class="size-val">{{size}}</span>
      </div>

      <button @click="toggleEraser" :class="['eraser-btn', {active: eraser}]" aria-pressed="false" title="Alternar goma">
        <img src="/eraser.png" alt="goma" class="eraser-img" />
        <span class="eraser-label">{{ eraser ? 'Goma: ON' : 'Goma: OFF' }}</span>
      </button>

      <button @click="clearCanvas" class="clear-btn">Borrar</button>
    </div>

    <div class="mt-3 mobile-back">
      <router-link to="/" class="back-btn">Volver al inicio</router-link>
    </div>
    <!-- Hidden YouTube player element for background audio -->
    <div ref="ytPlayerEl" style="width:0;height:0;overflow:hidden;position:absolute;left:-9999px;"></div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import p5 from 'p5'

export default {
  setup () {
    const sketchWrapper = ref(null)
    const shirtImg = ref(null)
    const color = ref('#000000')
    const size = ref(6)
    const eraser = ref(false)
    const showMask = ref(false)
    const swatches = ref([
      '#000000','#7f7f7f','#ffffff','#ff0000','#ff7f00','#ffff00','#7fff00','#00ff00',
      '#00ff7f','#00ffff','#007fff','#0000ff','#7f00ff','#ff00ff','#ff007f','#7f003f'
    ])
    let p5Instance = null
    // YouTube background audio player refs
    const ytPlayerEl = ref(null)
    let ytPlayer = null
    const ytBlocked = ref(false)

    function loadYouTubeApi() {
      return new Promise((resolve) => {
        if (window.YT && window.YT.Player) return resolve(window.YT)
        const existing = document.querySelector('script[data-youtube-api]')
        if (existing) {
          window.onYouTubeIframeAPIReady = () => resolve(window.YT)
          return
        }
        const s = document.createElement('script')
        s.src = 'https://www.youtube.com/iframe_api'
        s.setAttribute('data-youtube-api', '1')
        window.onYouTubeIframeAPIReady = () => resolve(window.YT)
        document.head.appendChild(s)
      })
    }

    function createYTPlayer(videoId = '7CVGDPqnZj8') {
      if (!ytPlayerEl.value || !window.YT) return null
      ytPlayer = new window.YT.Player(ytPlayerEl.value, {
        height: '0', width: '0', videoId,
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId, modestbranding: 1, rel: 0 },
        events: {
          onReady: (e) => {
            try {
              e.target.setVolume(40)
              e.target.playVideo()
            } catch (err) { /* ignore play errors */ }
          }
        }
      })
      return ytPlayer
    }

    async function tryStartYouTube(onUserGesture = false) {
      try {
        if (!window.YT || !window.YT.Player) await loadYouTubeApi()
        if (!ytPlayer) createYTPlayer('7CVGDPqnZj8')
        try {
          ytPlayer && ytPlayer.playVideo()
          ytBlocked.value = false
          return true
        } catch (e) {
          ytBlocked.value = true
          return false
        }
      } catch (e) {
        ytBlocked.value = true
        return false
      }
    }

    onMounted(() => {
      const initSketch = () => {
        if (p5Instance) return

        const sketch = (p) => {
          let canvas = null
          let maskImg = null
          let maskData = null
          let isDrawing = false

          function createCanvasSizedToImage() {
            const displayWidth = shirtImg.value ? Math.floor(shirtImg.value.clientWidth) : Math.min(window.innerWidth - 48, 600)
            const displayHeight = shirtImg.value ? Math.floor(shirtImg.value.clientHeight) : displayWidth
            try { if (sketchWrapper.value) { sketchWrapper.value.style.width = displayWidth + 'px'; sketchWrapper.value.style.height = displayHeight + 'px'; } } catch (e) {}

            if (!canvas) {
              canvas = p.createCanvas(displayWidth, displayHeight)
              canvas.parent(sketchWrapper.value)
            } else {
              p.resizeCanvas(displayWidth, displayHeight)
            }

            try {
              if (canvas.elt) {
                canvas.elt.style.position = 'absolute'
                canvas.elt.style.top = '0px'
                canvas.elt.style.left = '0px'
                canvas.elt.style.zIndex = '999'
                canvas.elt.style.pointerEvents = 'auto'
                // attach pointer handlers if available
                try { if (typeof p._attachPointerHandlers === 'function') p._attachPointerHandlers() } catch (err) { /* ignore */ }
              }
            } catch (e) {}
          }

          p.setup = () => {
            const src = shirtImg.value ? shirtImg.value.src : '/whitetshirt.png'
            p.loadImage(src, (img) => {
              maskImg = img
              img.loadPixels()
              const w = img.width
              const h = img.height
              maskData = new Uint8Array(w * h)
              for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                  const idx = (y * w + x) * 4 + 3
                  const a = img.pixels[idx]
                  maskData[y * w + x] = a > 8 ? 1 : 0
                }
              }
              console.log('maskImg size', img.width, img.height)
              createCanvasSizedToImage()
              p.clear()
            }, (err) => { console.warn('p5 loadImage failed', err); createCanvasSizedToImage(); p.clear(); })
          }

          p.windowResized = () => { createCanvasSizedToImage() }

          // Map a local (CSS) canvas coordinate to mask image and check alpha
          function pointAllowedLocal(localX, localY, rectW, rectH) {
            if (!maskData || !maskImg) return false
            const imgW = maskImg.width
            const imgH = maskImg.height
            const ix = Math.floor(localX * (imgW / rectW))
            const iy = Math.floor(localY * (imgH / rectH))
            if (ix < 0 || iy < 0 || ix >= imgW || iy >= imgH) return false
            return maskData[iy * imgW + ix] === 1
          }

          // Pointer-based drawing (more robust than p.mouseX across DPR / CSS scaling)
          let drawing = false
          let prevLocalX = 0
          let prevLocalY = 0
          let lastAllowedLocalX = null
          let lastAllowedLocalY = null
          let activePointerId = null

          function onPointerDown(e) {
            const el = canvas.elt
            const rect = el.getBoundingClientRect()
            const lx = e.clientX - rect.left
            const ly = e.clientY - rect.top
            if (!pointAllowedLocal(lx, ly, rect.width, rect.height)) return
            drawing = true
            activePointerId = e.pointerId
            try { el.setPointerCapture(activePointerId) } catch (err) {}
            prevLocalX = lx
            prevLocalY = ly
            lastAllowedLocalX = lx
            lastAllowedLocalY = ly
            e.preventDefault()
          }

          function onPointerMove(e) {
            if (!drawing || (activePointerId !== null && e.pointerId !== activePointerId)) return
            const el = canvas.elt
            const rect = el.getBoundingClientRect()
            const lx = e.clientX - rect.left
            const ly = e.clientY - rect.top

            // sample along the segment from prevLocal to (lx,ly)
            const dx = lx - prevLocalX
            const dy = ly - prevLocalY
            const dist = Math.hypot(dx, dy)
            const step = Math.max(1, Math.ceil(dist / Math.max(1, size.value * 0.6)))

            let lastAllowed = lastAllowedLocalX !== null && lastAllowedLocalY !== null ? { x: lastAllowedLocalX, y: lastAllowedLocalY } : null

            for (let i = 1; i <= step; i++) {
              const t = i / step
              const sx = prevLocalX + dx * t
              const sy = prevLocalY + dy * t
              const allowed = pointAllowedLocal(sx, sy, rect.width, rect.height)
              if (allowed) {
                if (!lastAllowed) {
                  lastAllowed = { x: sx, y: sy }
                } else {
                  const scaleX = p.width / rect.width
                  const scaleY = p.height / rect.height
                  const x1 = lastAllowed.x * scaleX
                  const y1 = lastAllowed.y * scaleY
                  const x2 = sx * scaleX
                  const y2 = sy * scaleY
                  p.noFill()
                  if (eraser.value) { p.erase(); p.strokeWeight(size.value); p.line(x1, y1, x2, y2); p.noErase(); }
                  else { p.noErase(); p.stroke(color.value); p.strokeWeight(size.value); p.line(x1, y1, x2, y2); }
                  lastAllowed = { x: sx, y: sy }
                }
              } else {
                // leave lastAllowed as null so segments are not connected across gaps
                lastAllowed = null
              }
            }

            // update trackers
            if (lastAllowed) {
              lastAllowedLocalX = lastAllowed.x
              lastAllowedLocalY = lastAllowed.y
            } else {
              lastAllowedLocalX = null
              lastAllowedLocalY = null
            }
            prevLocalX = lx
            prevLocalY = ly
            e.preventDefault()
          }

          function onPointerUp(e) {
            const el = canvas.elt
            try { if (activePointerId !== null) el.releasePointerCapture(activePointerId) } catch (err) {}
            drawing = false
            activePointerId = null
          }

          // Attach pointer handlers to the created canvas
          p._attachPointerHandlers = () => {
            try {
              const el = canvas.elt
              el.style.touchAction = 'none'
              el.addEventListener('pointerdown', onPointerDown)
              el.addEventListener('pointermove', onPointerMove)
              el.addEventListener('pointerup', onPointerUp)
              el.addEventListener('pointercancel', onPointerUp)
              el.addEventListener('pointerleave', onPointerUp)
            } catch (err) { console.warn('attach pointer handlers failed', err) }
          }

          p.draw = () => {
            if (showMask.value && maskImg) {
              p.push(); p.tint(255,0,0,80); p.image(maskImg, 0, 0, p.width, p.height); p.noTint(); p.pop();
            }
          }

          p.clearCanvas = () => { p.clear() }
        }

        p5Instance = new p5(sketch)
      }

      if (shirtImg.value && !shirtImg.value.complete) { shirtImg.value.onload = () => initSketch() } else { initSketch() }
      // try autoplaying the YouTube audio; if blocked, start on first user gesture
      tryStartYouTube(false)
      try { document && document.addEventListener && document.addEventListener('pointerdown', () => tryStartYouTube(true), { once: true }) } catch (e) {}
    })

    onBeforeUnmount(() => {
      if (p5Instance) p5Instance.remove()
      try { if (ytPlayer && ytPlayer.destroy) ytPlayer.destroy(); ytPlayer = null } catch (e) {}
    })

    const clearCanvas = () => {
      if (p5Instance && typeof p5Instance.clearCanvas === 'function') {
        p5Instance.clearCanvas()
      } else if (p5Instance) {
        p5Instance.background(255)
      }
    }

    const toggleEraser = () => { eraser.value = !eraser.value }

    return { sketchWrapper, shirtImg, color, size, eraser, swatches, clearCanvas, toggleEraser, showMask, ytPlayerEl }
  }
}
</script>

<style>
.p5-page { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 1rem; background-color: transparent; }
.p5-page::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/murocustom.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: 0;
  pointer-events: none;
}

.p5-page { z-index: 0; }
.p5-page > * { position: relative; z-index: 1; }
.shirt-container { position: relative; width: 100%; max-width: 600px; display: flex; align-items: center; justify-content: center; }
.shirt-img { width: 100%; height: auto; display: block; pointer-events: none; }
.sketch-wrapper { position: absolute; top: 0; left: 50%; transform: translateX(-50%); display: flex; align-items: center; justify-content: center; width: 100%; }

.controls { position: relative; margin-top: 1rem; display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; justify-content: center; background: rgba(255,255,255,0.96); padding: 0.6rem 0.8rem; border-radius: 10px; box-shadow: 0 6px 18px rgba(0,0,0,0.08); z-index: 20; }
.clear-btn { background: #42b883; color: white; border: none; padding: 0.5rem 0.9rem; border-radius: 6px; cursor: pointer; }
.clear-btn:hover { opacity: 0.95; }
.palette { display: flex; gap: 0.6rem; align-items: center; flex-direction: column; }
.swatches-grid { display: grid; grid-template-columns: repeat(8, 56px); gap: 0.7rem; align-items: center; }
.swatch { width: 56px; height: 18px; border-radius: 6px; border: 2px solid transparent; cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.06); transition: transform .12s ease, border-color .12s ease; }
.swatch.selected { border-color: #42b883; transform: translateY(-1px) scale(1.02); }
.size { display: flex; gap: 0.4rem; align-items: center; }
.size-val { min-width: 28px; text-align: center; }
.eraser-btn { background: #fff; border: 1px solid #ccc; padding: 0.4rem 0.7rem; border-radius: 6px; cursor: pointer; display:flex; gap:6px; align-items:center; transition: background .12s ease, border-color .12s ease; }
.eraser-btn.active { background: #f45b6b; border-color: #e23b4a; }
.eraser-img { width: 20px; height: 20px; object-fit: contain; filter: none; transition: filter .12s ease, transform .12s ease; }
.eraser-btn.active .eraser-img { filter: drop-shadow(0 1px 0 rgba(0,0,0,0.15)); transform: translateY(-1px) scale(1.02); }
.eraser-label { font-size: 0.95rem; color: #333; transition: color .12s ease, font-weight .12s ease; }
.eraser-btn.active .eraser-label { color: #fff; font-weight: 700; }
.eraser-btn:not(.active) .eraser-label { color: #333; font-weight: 600; }

/* Ensure the back button (global style in App.vue) still looks correct here */
.back-btn { margin-top: 0.8rem; }
.mobile-back { display: none; }

@media (max-width: 640px) {
  .controls { width: calc(100% - 32px); padding: 0.5rem; }
  .mobile-back { display: block; margin-bottom: 12px; }
}
</style>
  