import { useEffect, useRef, useState } from "react";
import { createPlayer } from "../game/player";
import { setupInput } from "../game/input";
import { startGameLoop } from "../game/gameLoop";
import {
	isMuted,
	playCoinSound,
	playHitSound,
	playJumpSound,
	toggleMute,
} from "../game/sound";

function Play() {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const [muted, setMutedState] = useState(() => isMuted());

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		canvas.width = 800;
		canvas.height = 600;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const player = createPlayer();
		const keys = { left: false, right: false };
		const cleanupInput = setupInput(keys);
		const stopGameLoop = startGameLoop(ctx, canvas, player, keys);

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "m" || e.key === "M") {
				setMutedState(toggleMute());
			}
		};
		window.addEventListener("keydown", handleKeyDown);

		return () => {
			stopGameLoop();
			cleanupInput();
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	const handleToggleMute = () => {
		setMutedState(toggleMute());
	};

	return (
		<div className="bg-black h-[100vh] flex flex-col items-center justify-center gap-3">
			<div className="w-[800px] flex items-center justify-between text-xs text-neutral-300">
				<span>Move: A / D or Arrow Keys · Mute: M</span>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={playJumpSound}
						className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
					>
						Jump SFX
					</button>
					<button
						type="button"
						onClick={playCoinSound}
						className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
					>
						Coin SFX
					</button>
					<button
						type="button"
						onClick={playHitSound}
						className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 cursor-pointer"
					>
						Hit SFX
					</button>
					<button
						type="button"
						onClick={handleToggleMute}
						className="px-2.5 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-white font-medium cursor-pointer"
					>
						{muted ? "Sound: Off" : "Sound: On"}
					</button>
				</div>
			</div>
			<canvas ref={canvasRef} style={{ border: "1px solid #ccc" }}></canvas>
		</div>
	);
}

export default Play;
