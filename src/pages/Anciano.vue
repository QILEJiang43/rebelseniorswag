<template>
  <div class="page anciano-page">
    <div class="cards-wrap">
      <div class="cards-left">
        <div class="card card-left">
          <div class="card-inner">
            <img src="/cargo-wood-camo.png" alt="wood camo pants" class="card-img" />
            <div class="card-text">Cuando quieras destacar desapercidibademente.</div>
          </div>
        </div>
      </div>

      <div class="cards-right">
        <div class="card card-top">
          <div class="card-inner">
            <img src="/hacefrio.png" alt="hace frio" class="card-img" />
            <div class="card-text">Sientete el protagonista de tu vida.</div>
          </div>
        </div>
        <div class="card card-bottom">
          <div class="card-inner">
            <img src="/wimbs.png" alt="wimbs" class="card-img" />
            <div class="card-text">Deja tu gran huella.</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Hidden YouTube player element for background audio -->
    <div ref="ytPlayerEl" style="width:0;height:0;overflow:hidden;position:absolute;left:-9999px;"></div>
  </div>
</template>

<script>
export default {
  name: 'Anciano',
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
    createYTPlayer(videoId = 'oVvrIcJbRMQ') {
      const el = this.$refs.ytPlayerEl
      if (!el || !window.YT) return null
      this.ytPlayer = new window.YT.Player(el, {
        height: '0', width: '0', videoId,
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId, modestbranding: 1, rel: 0 },
        events: {
          onReady: (e) => {
            try {
              e.target.setVolume(10)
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
        if (!this.ytPlayer) this.createYTPlayer('oVvrIcJbRMQ')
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
  }
}
</script>

<style scoped>
.anciano-page { position: relative; min-height: 100vh; padding: 2rem; display: flex; flex-direction: column; gap: 1.2rem; align-items: center; z-index: 0; }
.anciano-page::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/Ancianodeldia.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: -1;
}

/* Cards layout */
.cards-wrap { display: flex; gap: 2rem; width: 100%; max-width: 1100px; margin: 2.4rem auto 0; align-items: flex-start; }
.cards-left { flex: 1 1 48%; display:flex; align-items:flex-start; }
.card-left { transform: translate(-210px, 30px); }
.cards-right { flex: 1 1 48%; display:flex; flex-direction:column; gap:1.2rem; transform: translateX(200px); }
.card { background: rgba(255,255,255,0.6); border-radius: 12px; padding: 0.8rem; box-shadow: 0 8px 28px rgba(0,0,0,0.12); display:flex; gap:0.8rem; align-items:center; }
.card-img { width: 140px; height: auto; border-radius:8px; object-fit:cover; box-shadow: 0 6px 18px rgba(0,0,0,0.08); }
.card-text { font-size: 1.05rem; color: #222; font-weight: 600; line-height: 1.25; }
.card-left { padding: 1rem; }
.card-top { padding: 0.8rem; }
.card-bottom { padding: 0.8rem; }
/* Move only the top-right card up 30px */
.card-top { transform: translateY(-30px); }

/* Hover scale effect on inner content only */
.card-inner { display:flex; gap:0.8rem; align-items:center; transition: transform .18s cubic-bezier(.2,.9,.2,1); transform-origin: center left; }
.card:hover { box-shadow: 0 14px 48px rgba(0,0,0,0.16); }
.card:hover .card-inner { transform: scale(1.06); }

@media (max-width: 860px) {
  .cards-wrap { flex-direction: column; gap: 1rem; padding: 0 1rem; }
  .cards-left, .cards-right { flex: none; width: 100%; }
  .card-img { width: 120px; }
  .card-left { transform: none; }
  .card-top { transform: none; }
  .cards-right { transform: none; }
}
</style>
