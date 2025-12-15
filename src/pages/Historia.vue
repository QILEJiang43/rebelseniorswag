<template>
  <div class="page hist-page">
    <div class="video-container">
      <video class="hist-video" src="/videohistoria.mp4" controls playsinline preload="metadata"></video>
    </div>
  </div>
</template>

<script>
export default {
  mounted() {
    try {
      // save previous values to restore later
      this._prevHtmlOverflow = document.documentElement.style.overflow
      this._prevBodyOverflow = document.body.style.overflow
      document.documentElement.style.overflow = 'hidden'
      document.body.style.overflow = 'hidden'

      this._preventScroll = function (e) { e.preventDefault && e.preventDefault() }
      this._onKeyDown = function (e) {
        // block space, page up/down, arrows, home/end
        const keys = [32,33,34,35,36,37,38,39,40]
        if (keys.indexOf(e.keyCode) !== -1) { e.preventDefault && e.preventDefault() }
      }

      window.addEventListener('wheel', this._preventScroll, { passive: false })
      window.addEventListener('touchmove', this._preventScroll, { passive: false })
      window.addEventListener('keydown', this._onKeyDown, { passive: false })
    } catch (e) { /* ignore */ }
  },
  beforeUnmount() {
    try {
      document.documentElement.style.overflow = this._prevHtmlOverflow || ''
      document.body.style.overflow = this._prevBodyOverflow || ''
      window.removeEventListener('wheel', this._preventScroll)
      window.removeEventListener('touchmove', this._preventScroll)
      window.removeEventListener('keydown', this._onKeyDown)
    } catch (e) { /* ignore */ }
  }
}
</script>

<style scoped>
.hist-page { position: relative; padding: 1rem; height: 100vh; background-color: transparent; overflow: hidden; }
.hist-page::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url('/absolutecine.png');
  background-size: cover;
  background-position: center calc(50% - 50px);
  background-repeat: no-repeat;
  background-attachment: fixed;
  z-index: 0;
  pointer-events: none;
}
.hist-page { z-index: 0; }
.hist-page > * { position: relative; z-index: 1; }

.video-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 0.4rem 1rem 2rem;
  height: calc(100vh - 1rem);
}
.hist-video {
  width: min(78vw, 820px);
  height: auto;
  border-radius: 8px;
  box-shadow: 0 18px 34px rgba(0,0,0,0.30);
  background: #000;
  transform: translateY(2vh);
}

</style>
