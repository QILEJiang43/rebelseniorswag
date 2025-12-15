<template>
	<div class="page gallery-page">
		<h2 class="mt-3">Galería</h2>

			<div class="gallery-row top">
				<div v-for="(img, i) in images.slice(0, 3)" :key="i" class="gallery-item">
					<template v-if="!img.failed">
						<img :src="getSrc(img.src)" :alt="img.alt" class="gallery-img" @click="open(img.src)" @error="onImgError(i)" />
					</template>
					<template v-else>
						<div class="img-placeholder">Imagen no disponible</div>
					</template>
					<div class="caption">{{ img.alt }}</div>
				</div>
			</div>

			<div class="gallery-row bottom">
				<div v-for="(img, i) in images.slice(3)" :key="i" class="gallery-item">
					<template v-if="!img.failed">
						<img :src="getSrc(img.src)" :alt="img.alt" class="gallery-img" @click="open(img.src)" @error="onImgError(i + 3)" />
					</template>
					<template v-else>
						<div class="img-placeholder">Imagen no disponible</div>
					</template>
					<div class="caption">{{ img.alt }}</div>
				</div>
			</div>

	    <!-- Hidden YouTube player element for background audio -->
	    <div ref="ytPlayerEl" style="width:0;height:0;overflow:hidden;position:absolute;left:-9999px;"></div>

			<!-- Video modal for LaUltimaCana -->
			<transition name="modal">
				<div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
					<div class="modal-content" :class="{ fullscreen: modalFullscreen }">
						<video ref="modalVideo" :src="modalVideoSrc" controls autoplay playsinline></video>
					</div>
				</div>
			</transition>
	</div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// Images live in `public/` and are served from '/'.
// We encode URIs to be safe with non-ASCII characters in filenames.
const images = ref([
	{ src: '/MariaLisaEnmarcado.png', alt: 'Maria Lisa', failed: false },
	{ src: '/RevolucionAncianaEnmarcado.png', alt: 'Revolucion Anciana', failed: false },
	{ src: '/SadJacintoEnmarcado.png', alt: 'Jacinto Jester', failed: false },
	{ src: '/LaUltimaCanaEnmarcada.png', alt: 'La Última Caña', failed: false },
	{ src: '/adanenmarcado.png', alt: 'La creación de Alberto', failed: false },
	{ src: '/napoleonenmarcado.png', alt: 'Marqués', failed: false },
	{ src: '/screamenmarcado.jpg', alt: 'Dolores dolida', failed: false }
])

const modalOpen = ref(false)
const modalVideoSrc = ref('')
const modalVideo = ref(null)
const modalFullscreen = ref(false)

// YouTube player refs for background audio
const ytPlayerEl = ref(null)
let ytPlayer = null
const ytBlocked = ref(false)

// YouTube IFrame API loader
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

function createYTPlayer(videoId = 'k1-TrAvp_xs') {
	if (!ytPlayerEl.value || !window.YT) return null
	ytPlayer = new window.YT.Player(ytPlayerEl.value, {
		height: '0', width: '0', videoId,
		playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: videoId, modestbranding: 1, rel: 0 },
		events: {
			onReady: (e) => {
				try {
					// set reasonably loud volume (90)
					e.target.setVolume(90)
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
		if (!ytPlayer) createYTPlayer('k1-TrAvp_xs')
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

function getSrc(path) {
	// Build URL relative to Vite base so images load correctly in dev and prod.
	try {
		const base = import.meta.env.BASE_URL || '/'
		const clean = path.startsWith('/') ? path.slice(1) : path
		return encodeURI(base + clean)
	} catch (e) {
		return path
	}
}

function onImgError(index) {
	// mark image as failed so template can show a placeholder
	if (images.value[index]) images.value[index].failed = true
}

function open(src) {
 	// Normalize and check known images that should open videos (case-insensitive)
 	const name = (src || '').replace(/^\//, '').toLowerCase()
 	if (name.includes('laultimacana')) {
 		// open LaUltimaCana video
 		modalVideoSrc.value = getSrc('/videolaultimacana.mp4')
 		modalOpen.value = true
 		// small delay to ensure video element mounts
 		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
	} else if (name.includes('revolucion')) {
 		// open RevolucionAnciana video
 		modalVideoSrc.value = getSrc('/videorevolucion.mp4')
 		modalOpen.value = true
 		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
 	} else if (name.includes('marialisa') || name.includes('marialisaenmarcado') || name.includes('marialisaenmarcado.png')) {
 		// open MariaLisa video
 		modalFullscreen.value = false
 		modalVideoSrc.value = getSrc('/videomarialisa.mp4')
 		modalOpen.value = true
 		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
	} else if (name.includes('sadjacinto')) {
		// open SadJacinto video in larger/fullscreen modal
		modalFullscreen.value = true
		modalVideoSrc.value = getSrc('/videojacinto.mp4')
		modalOpen.value = true
		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
	} else if (name.includes('adan')) {
		// open Adan video in larger/fullscreen modal (same behavior as SadJacinto)
		modalFullscreen.value = true
		modalVideoSrc.value = getSrc('/videoadan.mp4')
		modalOpen.value = true
		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
	} else if (name.includes('scream')) {
		// open Scream video in larger/fullscreen modal
		modalFullscreen.value = true
		modalVideoSrc.value = getSrc('/videoscream.mp4')
		modalOpen.value = true
		setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
	} else if (name.includes('napoleon')) {
		// Try to open Napoleon video if it exists; otherwise open the image in a new tab
		const videoUrl = getSrc('/napoleonvideo.mov')
		fetch(videoUrl, { method: 'HEAD' }).then(res => {
			if (res && res.ok) {
				modalFullscreen.value = true
				modalVideoSrc.value = videoUrl
				modalOpen.value = true
				setTimeout(() => { try { if (modalVideo.value && modalVideo.value.play) modalVideo.value.play() } catch (e) {} }, 60)
			} else {
				window.open(getSrc('/napoleonenmarcado.png'), '_blank')
			}
		}).catch(() => {
			window.open(getSrc('/napoleonenmarcado.png'), '_blank')
		})
 	} else {
 		window.open(encodeURI(src), '_blank')
 	}
}

function closeModal() {
 	try { if (modalVideo.value && modalVideo.value.pause) modalVideo.value.pause() } catch (e) {}
 	modalOpen.value = false
 	modalVideoSrc.value = ''
}

onMounted(() => {
	// try autoplaying the YouTube audio; if blocked, start on first user gesture
	tryStartYouTube(false)
	try { document && document.addEventListener && document.addEventListener('pointerdown', () => tryStartYouTube(true), { once: true }) } catch (e) {}
})

onBeforeUnmount(() => {
	try { if (ytPlayer && ytPlayer.destroy) ytPlayer.destroy(); ytPlayer = null } catch (e) {}
})
</script>

<style scoped>
.gallery-page { position: relative; padding: 2.4rem; min-height: 100vh; background-color: transparent; }
.gallery-page::before {
	content: '';
	position: fixed;
	inset: 0;
	background-image: url('/murogaleria.png');
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	background-attachment: fixed;
	z-index: 0;
	pointer-events: none;
}

.gallery-page { z-index: 0; }
.gallery-page > * { position: relative; z-index: 1; }
.gallery-row {
	display: grid;
	gap: 1rem;
	align-items: start;
	margin-top: 2.4rem;
}
.gallery-row.top { grid-template-columns: repeat(3, minmax(220px, 1fr)); }
.gallery-row.bottom { grid-template-columns: repeat(4, minmax(180px, 1fr)); }
.gallery-item { display: flex; flex-direction: column; align-items: center; overflow: visible; }
.gallery-img {
	width: auto; /* show at natural width */
	height: auto; /* show at natural height */
	max-width: 100%; /* scale down if wider than container */
	max-height: 420px; /* limit very tall images */
	object-fit: contain;
	border-radius: 10px;
	box-shadow: 0 6px 18px rgba(0,0,0,0.12);
	cursor: pointer;
	transition: transform .15s ease, box-shadow .15s ease;
}
.gallery-img:hover { transform: translateY(-6px) scale(1.02); box-shadow: 0 10px 28px rgba(0,0,0,0.18); }
.caption { margin-top: 0.5rem; font-size: 0.95rem; color: #333; text-align: center; }

/* Modal styles */
.modal-overlay { position: fixed; inset: 0; display:flex; align-items:center; justify-content:center; background: rgba(0,0,0,0.6); z-index: 2000; }
.modal-content { position: relative; width: min(1100px, 96%); max-height: 90vh; background: #000; border-radius: 10px; padding: 0.6rem; box-shadow: 0 12px 40px rgba(0,0,0,0.6); transform: scale(.96); margin-top: 4vh; }
.modal-content video { width: 100%; height: auto; max-height: calc(90vh - 56px); display: block; border-radius: 6px; object-fit: contain; }
.modal-content.fullscreen { width: 98%; max-height: 96vh; padding: 0.4rem; margin-top: 2.5vh; }
.modal-content.fullscreen video { max-height: calc(96vh - 24px); }
/* modal close button removed; overlay @click.self still closes modal */

/* Transition animation */
.modal-enter-active { animation: modalIn .28s cubic-bezier(.2,.9,.2,1) forwards }
.modal-leave-active { animation: modalOut .18s ease forwards }
@keyframes modalIn { from { opacity: 0; transform: scale(.96) translateY(8px) } to { opacity: 1; transform: scale(1) translateY(0) } }
@keyframes modalOut { from { opacity: 1; transform: scale(1) } to { opacity: 0; transform: scale(.98) } }

.img-placeholder {
	width: 100%;
	height: 320px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: #f5f5f5;
	color: #777;
	border-radius: 10px;
	font-weight: 700;
	box-shadow: 0 6px 18px rgba(0,0,0,0.06);
}

@media (max-width: 1100px) {
 	.gallery-row.top { grid-template-columns: repeat(2, minmax(220px, 1fr)); }
 	.gallery-row.bottom { grid-template-columns: repeat(2, minmax(180px, 1fr)); }
}
@media (max-width: 600px) {
 	.gallery-row.top, .gallery-row.bottom { grid-template-columns: repeat(1, minmax(160px, 1fr)); }
 	.gallery-img { max-height: 220px; }
}
@media (max-width: 900px) {
 	.gallery-img { max-height: 320px; }
}
@media (max-width: 480px) {
 	.gallery-img { max-height: 220px; }
}
</style>
