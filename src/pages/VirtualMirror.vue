<template>
  <div class="page virtual-mirror">

    <section class="mirror-section">
      <div class="video-wrap">
        <video ref="videoEl" autoplay playsinline muted class="video-el"></video>
        <canvas ref="asciiCanvas" class="ascii-canvas" v-show="streamActive"></canvas>
        <!-- Hidden YouTube player element for background audio -->
        <div ref="ytPlayerEl" style="width:0;height:0;overflow:hidden;position:absolute;left:-9999px;"></div>
      </div>

      <div class="controls">
        <button @click="toggleCamera" class="btn">{{ streamActive ? 'Detener Cámara' : 'Iniciar Cámara' }}</button>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

export default {
  setup() {
    const videoEl = ref(null)
    const asciiCanvas = ref(null)
    const stream = ref(null)
    const streamActive = ref(false)
    const asciiLoop = { id: null }
    // fixed contrast for permanent ASCII effect
    const FIXED_CONTRAST = 1.8
    const ytPlayerEl = ref(null)
    let ytPlayer = null
    const ytBlocked = ref(false)

    function getCharForBrightness(v) {
      const chars = "@#%&$QW9876543210?*+;:,. `~<>/\\|(){}[]-_^°ªº¡!¿" + "█▓▒░"
      const len = chars.length
      return chars[Math.floor((v / 255) * (len - 1))]
    }

    // YouTube IFrame API loader
    function loadYouTubeApi() {
      return new Promise((resolve) => {
        if (window.YT && window.YT.Player) return resolve(window.YT)
        const existing = document.querySelector('script[data-youtube-api]')
        if (existing) {
          const onReady = () => { resolve(window.YT) }
          window.onYouTubeIframeAPIReady = onReady
          return
        }
        const s = document.createElement('script')
        s.src = 'https://www.youtube.com/iframe_api'
        s.setAttribute('data-youtube-api', '1')
        window.onYouTubeIframeAPIReady = () => { resolve(window.YT) }
        document.head.appendChild(s)
      })
    }

    function createYTPlayer(videoId = 'YoXQaja6Idc') {
      if (!ytPlayerEl.value) return null
      ytPlayer = new window.YT.Player(ytPlayerEl.value, {
        height: '0', width: '0', videoId,
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId, modestbranding: 1, rel: 0 },
        events: {
            onReady: (e) => {
            try {
              // Increase default volume by 50% (60 -> 90)
              const base = 60
              const increased = Math.min(100, Math.round(base * 1.5))
              e.target.setVolume(increased)
              // attempt play; may be blocked
              e.target.playVideo()
            } catch (err) {}
          }
        }
      })
      return ytPlayer
    }

    async function tryStartYouTube(onUserGesture = false) {
      try {
        if (!window.YT || !window.YT.Player) await loadYouTubeApi()
        if (!ytPlayer) createYTPlayer('YoXQaja6Idc')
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

    async function ensureVideoReady(video, timeout = 1200) {
      return new Promise((resolve) => {
        if (video && (video.videoWidth > 0 || video.readyState >= 2)) return resolve()
        let resolved = false
        const onPlay = () => { if (!resolved) { resolved = true; cleanup(); resolve() } }
        const onLoaded = () => { if (!resolved) { resolved = true; cleanup(); resolve() } }
        const cleanup = () => { video.removeEventListener('playing', onPlay); video.removeEventListener('loadeddata', onLoaded) }
        video.addEventListener('playing', onPlay)
        video.addEventListener('loadeddata', onLoaded)
        setTimeout(() => { if (!resolved) { resolved = true; cleanup(); resolve() } }, timeout)
      })
    }

    async function startAsciiLoop() {
      if (!videoEl.value || !asciiCanvas.value) return
      const video = videoEl.value
      const canvas = asciiCanvas.value
      const main = canvas.getContext('2d')
      const temp = document.createElement('canvas')
      const tctx = temp.getContext('2d')
      let sampleW = 160, sampleH = 120

      function resize() {
        const rect = video.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return
        canvas.width = Math.floor(rect.width)
        canvas.height = Math.floor(rect.height)
        canvas.style.width = rect.width + 'px'
        canvas.style.height = rect.height + 'px'
        sampleW = Math.max(80, Math.floor(rect.width / 8))
        sampleH = Math.max(48, Math.floor(rect.height / 12))
        temp.width = sampleW
        temp.height = sampleH
      }

      try { await ensureVideoReady(video, 1200) } catch (e) {}

      function draw() {
        if (!streamActive.value) { asciiLoop.id = null; return }
        try {
          const rect = video.getBoundingClientRect()
          if (rect.width === 0 || rect.height === 0) { asciiLoop.id = requestAnimationFrame(draw); return }

          tctx.drawImage(video, 0, 0, sampleW, sampleH)
          const img = tctx.getImageData(0, 0, sampleW, sampleH).data

          main.clearRect(0, 0, canvas.width, canvas.height)
          main.fillStyle = '#000'
          main.fillRect(0, 0, canvas.width, canvas.height)

          const cellW = canvas.width / sampleW
          const cellH = canvas.height / sampleH
          const fontSize = Math.max(6, Math.floor(Math.min(cellW, cellH) * 0.9))
          main.font = fontSize + 'px monospace'
          main.textAlign = 'center'
          main.textBaseline = 'middle'
          main.lineJoin = 'round'

          for (let y = 0; y < sampleH; y++) {
            for (let x = 0; x < sampleW; x++) {
              const i = (y * sampleW + x) * 4
              let r = img[i], g = img[i + 1], b = img[i + 2]
              const v = 0.2126 * r + 0.7152 * g + 0.0722 * b
              const ch = getCharForBrightness(v)
              const adj = (c) => Math.max(0, Math.min(255, Math.round((c - 128) * FIXED_CONTRAST + 128)))
              const rr = adj(r), gg = adj(g), bb = adj(b)
              main.lineWidth = Math.max(1, Math.floor(fontSize * 0.12))
              main.strokeStyle = 'rgba(0,0,0,0.7)'
              main.fillStyle = `rgb(${rr},${gg},${bb})`
              try { main.strokeText(ch, x * cellW + cellW / 2, y * cellH + cellH / 2) } catch (e) {}
              main.fillText(ch, x * cellW + cellW / 2, y * cellH + cellH / 2)
            }
          }
        } catch (e) {}
        asciiLoop.id = requestAnimationFrame(draw)
      }

      resize()
      draw()
      window.addEventListener('resize', resize)
      asciiLoop._resize = resize
    }

    function stopAscii() {
      if (asciiLoop.id) { cancelAnimationFrame(asciiLoop.id); asciiLoop.id = null }
      if (asciiLoop._resize) { window.removeEventListener('resize', asciiLoop._resize); asciiLoop._resize = null }
    }

    async function startCamera() {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        stream.value = s
        if (videoEl.value) {
          try { videoEl.value.srcObject = s } catch (e) { videoEl.value.src = window.URL.createObjectURL(s) }
          try { await videoEl.value.play().catch(()=>{}) } catch (e) {}
        }
        streamActive.value = true
        // always start ASCII loop when the camera is started
        await nextTick()
        startAsciiLoop()
      } catch (err) {
        console.error('Camera error', err)
      }
    }

    function stopCamera() {
      try {
        if (stream.value) { stream.value.getTracks().forEach(t => t.stop()); stream.value = null }
      } catch (e) {}
      streamActive.value = false
      try { stopAscii() } catch (e) {}
      if (videoEl.value) { try { videoEl.value.srcObject = null } catch (e) { videoEl.value.src = '' } }
    }

    function toggleCamera() { if (streamActive.value) stopCamera(); else startCamera() }

    onMounted(() => { try { document && document.body && document.body.classList.add('no-scroll') } catch (e) {} })
        onMounted(() => {
          try { document && document.body && document.body.classList.add('no-scroll') } catch (e) {}
          // attempt to start YouTube audio automatically; if blocked, start on first gesture
          tryStartYouTube(false)
          try { document && document.addEventListener && document.addEventListener('pointerdown', () => tryStartYouTube(true), { once: true }) } catch (e) {}
        })
    onBeforeUnmount(() => { try { stopAscii() } catch (e) {}; try { stopCamera() } catch (e) {}; try { document && document.body && document.body.classList.remove('no-scroll') } catch (e) {} })
    onBeforeUnmount(() => {
      try { stopAscii() } catch (e) {}
      try { stopCamera() } catch (e) {}
      try { document && document.body && document.body.classList.remove('no-scroll') } catch (e) {}
      try { if (ytPlayer && ytPlayer.destroy) ytPlayer.destroy(); ytPlayer = null } catch (e) {}
    })

    return { videoEl, asciiCanvas, streamActive, toggleCamera, ytPlayerEl }
  }
}
</script>

<style scoped>
.virtual-mirror { position: relative; min-height: 100vh; padding: 1.6rem; text-align: center; z-index: 0 }
.virtual-mirror::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/lavabo.png');
  background-size: cover;
  background-position: center calc(50% - 95px);
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: -1;
  pointer-events: none;
}
.video-wrap { position: relative; width: 100%; max-width: 780px; margin: 0 auto; transform: translateY(24px); }
.video-el { width: 100%; border-radius: 8px; display: block }
.ascii-canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none }
.controls { margin-top: 0.8rem; display:flex; gap:0.6rem; align-items:center; justify-content:center; background: transparent }
.btn { padding:0.5rem 0.8rem; background: #d23b3b; background-color: #d23b3b !important; color:white; border-radius:8px; border:none; box-shadow:none; -webkit-appearance: none; appearance: none }
.toggle { display:inline-flex; align-items:center; gap:0.4rem }
</style>
