import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const animationMedia = gsap.matchMedia();

animationMedia.add('(prefers-reduced-motion: no-preference)', () => {
	const homeHero = document.querySelector('.hero');

	if (homeHero) {
		const heroArtwork = homeHero.querySelector('.hero-art');
		const heroContent = homeHero.querySelector('.hero-content');
		const heroSideNote = homeHero.querySelector('.hero-side-note');

		if (heroArtwork && heroContent) {
			const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

			intro
				.fromTo(
					heroArtwork,
					{ autoAlpha: 0, scale: 1.04 },
					{ autoAlpha: 1, scale: 1, duration: 1.1 },
				)
				.fromTo(
					heroContent.children,
					{ autoAlpha: 0, y: 22 },
					{ autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.12 },
					'-=0.8',
				);

			if (heroSideNote) {
				intro.fromTo(
					heroSideNote,
					{ autoAlpha: 0, x: 12 },
					{ autoAlpha: 1, x: 0, duration: 0.5 },
					'-=0.45',
				);
			}
		}
	}

	const pageIntro = document.querySelector(
		'.page-banner .banner-copy, .festival-banner .banner-copy, .visit-hero',
	);

	if (pageIntro) {
		gsap.fromTo(
			pageIntro,
			{ autoAlpha: 0, y: 20 },
			{ autoAlpha: 1, y: 0, duration: 0.75, ease: 'power2.out' },
		);
	}

	gsap.utils.toArray('.reveal').forEach((element) => {
		gsap.fromTo(
			element,
			{ autoAlpha: 0, y: 24 },
			{
				autoAlpha: 1,
				y: 0,
				duration: 0.65,
				ease: 'power2.out',
				scrollTrigger: {
					trigger: element,
					start: 'top 88%',
					toggleActions: 'play none none reverse',
				},
			},
		);
	});

	const progressBar = document.querySelector('[data-scroll-progress]');

	if (progressBar) {
		gsap.to(progressBar, {
			scaleX: 1,
			ease: 'none',
			scrollTrigger: {
				trigger: document.documentElement,
				start: 'top top',
				end: 'max',
				scrub: true,
			},
		});
	}
});
