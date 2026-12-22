// The viewports UI debug shows, per device: popular sizes (width and height, in CSS px), and both ends of a range where a
// layout changes. Each frame is that viewport: a part sized to the window (100svh) shows as it would on the device.
// bezel, radius: the white border around the frame, in the same px (the screen's corners; the border's are bezel wider). It sits
// outside the viewport, so the page keeps its full size.
// Ranges as AGENTS.md and DESIGN.md set them: mobile up to 767, tablet 768–1023, tablet wide 1024–1279, desktop 1280 up.

export const DEVICES = {
	mobile: {
		label: 'Mobile',
		icon: 'phone',
		bezel: 8,
		radius: 24,
		frames: [
			{ w: 360, h: 800, note: 'Android' },
			{ w: 375, h: 667, note: 'iPhone SE' },
			{ w: 390, h: 844, note: 'iPhone' },
			{ w: 430, h: 932, note: 'iPhone Pro Max' },
		],
	},
	tablet: {
		label: 'Tablet',
		icon: 'tablet',
		bezel: 14,
		radius: 20,
		frames: [
			{ w: 768, h: 1024, note: 'iPad mini, start of tablet' },
			{ w: 834, h: 1194, note: 'iPad Pro portrait' },
			{ w: 1024, h: 768, note: 'iPad landscape, start of tablet wide' },
			{ w: 1279, h: 800, note: 'end of tablet wide' },
		],
	},
	desktop: {
		label: 'Desktop',
		icon: 'desktop',
		bezel: 16,
		radius: 12,
		frames: [
			{ w: 1280, h: 800, note: 'start of desktop' },
			{ w: 1440, h: 900, note: 'MacBook' },
			{ w: 1536, h: 864, note: 'Windows laptop' },
			{ w: 1920, h: 1080, note: 'Full HD' },
		],
	},
}

export const RANGES = {
	mobile: 'Mobile',
	tablet: 'Tablet',
	'tablet-wide': 'Tablet wide',
	desktop: 'Desktop',
}

/** The range a viewport width falls in. */
export const rangeOf = (px) => (px < 768 ? 'mobile' : px < 1024 ? 'tablet' : px < 1280 ? 'tablet-wide' : 'desktop')
