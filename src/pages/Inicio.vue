
<template>
  <div class="page inicio-page">
    <!-- Hidden YouTube player element for background audio -->
    <div ref="ytPlayerEl" style="width:0;height:0;overflow:hidden;position:absolute;left:-9999px;"></div>
    <router-link to="/custom" class="fixed-custom-btn" aria-label="Ir a Custom" @click.prevent="handleDoorClick('/custom')">Custom</router-link>
    <router-link to="/galeria" class="fixed-gallery-btn" aria-label="Ir a Galería" @click.prevent="handleDoorClick('/galeria')">Galería</router-link>
    <router-link to="/anciano" class="center-anciano-btn" aria-label="Ir a Anciano" @click.prevent="handleDoorClick('/anciano')">Anciano</router-link>
    <router-link to="/historia" class="historia-btn" aria-label="Ir a Historia" @click.prevent="handleDoorClick('/historia')">Historia</router-link>
    <router-link to="/virtual-mirror" class="fixed-vr-btn" aria-label="Ir a Virtual Mirror" @click.prevent="handleDoorClick('/virtual-mirror')">VR</router-link>
  </div>
</template>

<script>
export default {
  name: 'Inicio',
  data() {
    return {
      ytPlayer: null,
      ytBlocked: false
    }
  },
  mounted() {
    document && document.body && document.body.classList.add('no-scroll')
    // try autoplaying background YouTube audio (may be blocked until user gesture)
    try { this.tryStartYouTube && this.tryStartYouTube(false) } catch (e) {}
    try { document && document.addEventListener && document.addEventListener('pointerdown', () => { try { this.tryStartYouTube && this.tryStartYouTube(true) } catch (e) {} }, { once: true }) } catch (e) {}
  },
  beforeUnmount() {
    document && document.body && document.body.classList.remove('no-scroll')
    try { if (this.ytPlayer && this.ytPlayer.destroy) this.ytPlayer.destroy(); this.ytPlayer = null } catch (e) {}
  },
  methods: {
    loadYouTubeApi() {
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
    },
    createYTPlayer(videoId = 'N4g4502eGfk') {
      const el = this.$refs.ytPlayerEl
      if (!el || !window.YT) return null
      this.ytPlayer = new window.YT.Player(el, {
        height: '0', width: '0', videoId,
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId, modestbranding: 1, rel: 0 },
        events: {
          onReady: (e) => {
            try {
              e.target.setVolume(15)
              e.target.playVideo()
            } catch (err) { /* ignore play errors */ }
          }
        }
      })
      return this.ytPlayer
    },
    async tryStartYouTube(onUserGesture = false) {
      try {
        if (!window.YT || !window.YT.Player) await this.loadYouTubeApi()
        if (!this.ytPlayer) this.createYTPlayer('N4g4502eGfk')
        try {
          this.ytPlayer && this.ytPlayer.playVideo()
          this.ytBlocked = false
          return true
        } catch (e) {
          this.ytBlocked = true
          return false
        }
      } catch (e) {
        this.ytBlocked = true
        return false
      }
    }
    ,
    // Play a one-shot YouTube audio (ephemeral player attached to body) starting at given second
    playOneShot(videoId = 'hvVSCwxCVDE', startSec = 3, volume = 90) {
      return new Promise(async (resolve) => {
        try {
          if (!window.YT || !window.YT.Player) await this.loadYouTubeApi()

          // create ephemeral container on body so it survives navigation/unmount of this component
          const container = document.createElement('div')
          container.style.width = '0px'
          container.style.height = '0px'
          container.style.overflow = 'hidden'
          container.style.position = 'fixed'
          container.style.left = '-9999px'
          document.body.appendChild(container)

          const p = new window.YT.Player(container, {
            height: '0', width: '0', videoId,
            playerVars: { autoplay: 1, controls: 0, start: startSec, modestbranding: 1, rel: 0 },
            events: {
              onReady: (e) => {
                try { e.target.setVolume(volume); e.target.seekTo(startSec, true); e.target.playVideo(); } catch (err) {}
                resolve(true)
              },
              onStateChange: (e) => {
                // cleanup when ended
                if (window.YT && e.data === window.YT.PlayerState.ENDED) {
                  try { e.target.destroy && e.target.destroy(); } catch (er) {}
                  try { container && container.parentNode && container.parentNode.removeChild(container); } catch (er) {}
                }
              }
            }
          })

          // safety cleanup in case ended doesn't fire
          setTimeout(() => {
            try { p && p.destroy && p.destroy(); } catch (e) {}
            try { container && container.parentNode && container.parentNode.removeChild(container); } catch (e) {}
          }, 35000)
        } catch (e) { resolve(false) }
      })
    },

    // Called when an invisible door/button is clicked
    async handleDoorClick(path) {
      try {
        // Play one-shot; attach ephemeral player so it won't stop any other page audio players
        this.playOneShot('hvVSCwxCVDE', 3, 90).catch(() => {})
        // Navigate shortly after starting playback so audio can continue (ephemeral player lives on body)
        setTimeout(() => { this.$router.push(path) }, 500)
      } catch (e) {
        this.$router.push(path)
      }
    }
  }
}
</script>

<style scoped>
.inicio-page { position: relative; min-height: 100vh; padding: 2rem; display:flex; flex-direction:column; gap:1rem; align-items:center; justify-content:center; z-index: 0; }
.inicio-page::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/puertas.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: -1;
}
.inicio-page p { color: #444 }

.fixed-custom-btn {
  position: fixed;
  left: calc(100vw / 10);
  top: 60vh;
  transform: translateY(-50%);
  z-index: 50;
  background: transparent;
  color: transparent;
  opacity: 0;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 700;
  box-shadow: none;
}
.fixed-custom-btn:hover { opacity: 0.95; transform: translateY(-50%) translateY(-2px); }

.fixed-gallery-btn {
  position: fixed;
  left: calc(100vw / 2.95);
  top: 50vh;
  transform: translateY(-50%);
  z-index: 50;
  background: transparent;
  color: transparent;
  opacity: 0;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 700;
  box-shadow: none;
}
.fixed-gallery-btn:hover { opacity: 0.95; transform: translateY(-50%) translateY(-2px); }

.center-anciano-btn {
  position: absolute;
  left: 57%;
  top: 34%;
  transform: translate(-50%, -50%);
  z-index: 60;
  background: transparent;
  color: transparent;
  opacity: 0;
  padding: 12px 18px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 700;
  box-shadow: none;
}
.center-anciano-btn:hover { transform: translate(-50%, -50%) translateY(-3px); opacity: 0.98; }

.historia-btn {
  position: fixed;
  right: 35%;
  top: 50vh;
  transform: translateY(-50%);
  z-index: 60;
  background: transparent;
  color: transparent;
  opacity: 0;
  padding: 10px 14px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 700;
  box-shadow: none;
}
.historia-btn:hover { opacity: 0.95; transform: translateY(-50%) translateY(-3px); }

.fixed-vr-btn {
  position: fixed;
  right: 21%;
  top: 60vh;
  transform: translateY(-50%);
  z-index: 60;
  background: transparent;
  color: transparent;
  opacity: 0;
  padding: 10px 14px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 700;
  box-shadow: none;
}
.fixed-vr-btn:hover { opacity: 0.95; transform: translateY(-50%) translateY(-3px); }
</style>

<style>
.no-scroll { overflow: hidden; height: 100%; }
</style>
