let audioCtx: AudioContext | null = null;
let muted = false;

function getAudioContext(): AudioContext | null {
	if (muted || typeof window === "undefined") return null;

	if (!audioCtx) {
		const AudioContextCtor =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext })
				.webkitAudioContext;
		if (!AudioContextCtor) return null;
		audioCtx = new AudioContextCtor();
	}

	if (audioCtx.state === "suspended") {
		void audioCtx.resume();
	}

	return audioCtx;
}

export function isMuted(): boolean {
	return muted;
}

export function setMuted(value: boolean): void {
	muted = value;
}

export function toggleMute(): boolean {
	muted = !muted;
	return muted;
}

function playTone(
	type: OscillatorType,
	startFreq: number,
	endFreq: number,
	duration: number,
	gainLevel: number,
	startTimeOffset = 0
): void {
	const ctx = getAudioContext();
	if (!ctx) return;

	const now = ctx.currentTime + startTimeOffset;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = type;
	osc.frequency.setValueAtTime(startFreq, now);
	if (endFreq !== startFreq) {
		osc.frequency.exponentialRampToValueAtTime(
			Math.max(1, endFreq),
			now + duration
		);
	}

	gain.gain.setValueAtTime(gainLevel, now);
	gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

	osc.connect(gain);
	gain.connect(ctx.destination);

	osc.start(now);
	osc.stop(now + duration);
}

/** Crisp rising sweep for jumping. */
export function playJumpSound(): void {
	playTone("square", 220, 560, 0.14, 0.08);
}

/** Classic two-note chime for collecting a coin or item. */
export function playCoinSound(): void {
	playTone("sine", 987.77, 987.77, 0.08, 0.1, 0);
	playTone("sine", 1318.51, 1318.51, 0.18, 0.1, 0.07);
}

/** Descending buzz/thud for taking damage or game over. */
export function playHitSound(): void {
	playTone("sawtooth", 180, 55, 0.22, 0.12);
}

/** Subtle thump when bumping into the canvas boundary. */
export function playWallBumpSound(): void {
	playTone("triangle", 140, 70, 0.08, 0.09);
}
