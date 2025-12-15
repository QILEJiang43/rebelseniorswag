<template>
	<div>
		<nav class="top-nav">
			<img src="/logorebelswag.png" alt="logo" class="nav-logo" />
			<div class="nav-inner">
				<router-link to="/home" class="nav-btn">Inicio</router-link>
				<router-link to="/custom" class="nav-btn">Customiza tu camiseta</router-link>
				<router-link to="/galeria" class="nav-btn">Galeria</router-link>
				<router-link to="/anciano" class="nav-btn">Anciano el dia</router-link>
				<router-link to="/historia" class="nav-btn">Historia</router-link>
				<router-link to="/virtual-mirror" class="nav-btn">Espejo Virtual</router-link>
				<button class="theme-toggle" :class="{ on: darkMode }" @click="toggleTheme" :aria-pressed="darkMode" :title="darkMode ? 'Modo claro' : 'Modo oscuro'">
					<span class="switch-track" aria-hidden="true">
						<span class="switch-knob"></span>
					</span>
					<span class="sr-only">{{ darkMode ? 'Modo oscuro' : 'Modo claro' }}</span>
				</button>
			</div>
		</nav>

		<div class="content">
			<router-view />
		</div>
	</div>
</template>


<script>
export default {
	name: 'App',
	data() {
		return { darkMode: false }
	},
	created() {
		try {
			const v = localStorage.getItem('darkMode')
			this.darkMode = v === 'true'
		} catch (e) {}
		this.apply()
	},
	methods: {
		toggleTheme() {
			this.darkMode = !this.darkMode
			try { localStorage.setItem('darkMode', this.darkMode) } catch (e) {}
			this.apply()
		},
		apply() {
			try { document.documentElement.classList.toggle('dark', !!this.darkMode) } catch (e) {}
		}
	}
}
</script>


<style>
/* Navbar fixed at top */
.top-nav {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 1000;
	background: #b22222; /* darker red for stronger contrast */
	box-shadow: 0 2px 8px rgba(0,0,0,0.12);
}
.nav-inner {
	display: flex;
	gap: 0.6rem;
	align-items: center;
	justify-content: center;
	padding: 0.5rem 0.8rem;
}
.nav-btn {
	color: white;
	text-decoration: none;
	padding: 0.4rem 0.9rem;
	border-radius: 8px;
	background: rgba(255,255,255,0.06);
	white-space: nowrap;
	font-weight: 600;
}
.nav-btn:hover { background: rgba(120,10,10,0.85); color: #fff; }
.nav-btn:focus { outline: 2px solid rgba(255,255,255,0.12); }
.nav-btn.router-link-exact-active {
	background: rgba(95,11,11,0.95);
	font-weight: 700;
}

/* space for the fixed navbar so page content isn't hidden */
.content {
	padding-top: 64px;
}

/* Logo on the left of the navbar */
.nav-logo {
	position: absolute;
	left: 12px;
	top: 4px;
	height: 40px;
	width: auto;
}

/* Make space for logo so centered links don't overlap */
.nav-inner { padding-left: 80px; }

/* Theme toggle button */
.theme-toggle {
	margin-left: 8px;
	border: none;
	background: transparent;
	padding: 0;
	cursor: pointer;
	display: inline-flex;
	align-items: center;
}
.theme-toggle:focus { outline: 2px solid rgba(255,255,255,0.2); border-radius: 6px; }

.switch-track {
	display: inline-block;
	width: 44px;
	height: 22px;
	border-radius: 14px;
	background: #ff8a80; /* swapped: default (light mode) now shows the red */
	position: relative;
	transition: background 180ms ease;
}
.switch-track .switch-knob {
	position: absolute;
	left: 3px;
	top: 50%;
	transform: translateY(-50%);
	width: 16px;
	height: 16px;
	border-radius: 50%;
	background: #fff1f1; /* swapped: default knob tint */
	box-shadow: 0 1px 3px rgba(0,0,0,0.35);
	transition: left 180ms ease, background 180ms ease;
}
.theme-toggle.on .switch-track { background: rgba(255,255,255,0.12); }
.theme-toggle.on .switch-knob { left: calc(100% - 19px); background: #ffffff; }

.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }

/* Dark-mode navbar color (darker red) */
.dark .top-nav { background: #5f0b0b !important; }

/* In dark mode, use a lighter red for navbar button hover/active to increase visibility */
.dark .nav-btn:hover { background: #ff6b6b; color: #fff; }
.dark .nav-btn.router-link-exact-active { background: #ff4d4d; color: #fff; font-weight: 700; }

/* Global back button used on pages (consolidated) */
.back-btn {
	display: inline-block;
	padding: 0.6rem 1rem;
	background: #b22222; /* darker red for contrast */
	color: white;
	text-decoration: none;
	border-radius: 8px;
	font-weight: 600;
}
.back-btn:hover { opacity: 0.95; }
.dark .back-btn { background: #5f0b0b; }

</style>
