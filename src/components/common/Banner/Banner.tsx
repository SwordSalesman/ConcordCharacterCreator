import React, { useEffect, useRef, useState } from "react";
import { BiChevronUp } from "react-icons/bi";
import { RiExternalLinkLine } from "react-icons/ri";
import { cn } from "@/lib/utils";
import { AlertBannerMessage, getAlertBannerMessage } from "@/hooks/use-firebase";

const BANNER_VARIANTS = ["success", "warning", "error"] as const;
const COLLAPSED_HEIGHT = 26;
const EXPANDED_PADDING_Y = 20; // py-2.5, top and bottom
const BANNER_STATE_KEY = "waystone-banner-state";

// Quick non-cryptographic string hash, used to tell banners apart.
function hashString(s: string): string {
	let h = 0;
	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
	return h.toString(36);
}

// Remembers whether the user collapsed the current banner. Only the latest banner's state is kept.
function getStoredExpanded(bannerId: string): boolean {
	try {
		const stored = JSON.parse(localStorage.getItem(BANNER_STATE_KEY) ?? "null");
		return stored?.id === bannerId ? stored.expanded !== false : true;
	} catch {
		return true;
	}
}

function toBannerVariant(variant?: string): BannerVariant {
	return BANNER_VARIANTS.find((v) => v === variant) ?? "warning";
}

// Shows the alert banner from the public/alertBannerMessage document, if it exists and is active.
export function Banner() {
	const [message, setMessage] = useState<AlertBannerMessage | null>(null);

	useEffect(() => {
		let cancelled = false;
		getAlertBannerMessage()
			.then((data) => {
				if (!cancelled) setMessage(data);
			})
			.catch((error) => console.error("Failed to load alert banner", error));
		return () => {
			cancelled = true;
		};
	}, []);

	if (!message?.active) return null;

	const { title, body, linkText, linkUrl } = message;
	return (
		<BannerInternal
			show
			bannerId={hashString(`${title ?? ""}|${body ?? ""}`)}
			full={
				<div>
					{title && <b>{title}</b>}
					{body && <p className="">{body}</p>}
					{linkUrl && (
						<a
							href={linkUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1 rounded border border-solid px-1 py-0.5 cursor-pointer"
						>
							{linkText || linkUrl}
							<RiExternalLinkLine />
						</a>
					)}
				</div>
			}
			summary={<p>{title}</p>}
			type={toBannerVariant(message.variant)}
		/>
	);
}

export type BannerVariant = "success" | "warning" | "error";

function BannerInternal({
	show,
	bannerId,
	full,
	summary,
	type,
}: {
	show: boolean;
	bannerId: string;
	full: React.ReactNode;
	summary: React.ReactNode;
	type: BannerVariant;
}) {
	const [expanded, setExpanded] = useState(() => getStoredExpanded(bannerId));
	// CSS can't transition to `height: auto`, so measure the full message and animate to its pixel height.
	const fullRef = useRef<HTMLDivElement>(null);
	const [fullHeight, setFullHeight] = useState(0);

	function handleClick() {
		setExpanded((v) => !v);
	}

	function scrollToBanner() {
		window.scrollTo({ top: 0, behavior: "smooth" });
	}

	// Overwrites any previous banner's state, so old banners aren't tracked.
	useEffect(() => {
		localStorage.setItem(BANNER_STATE_KEY, JSON.stringify({ id: bannerId, expanded }));
	}, [bannerId, expanded]);

	useEffect(() => {
		if (show) scrollToBanner();
	}, [show]);

	useEffect(() => {
		const el = fullRef.current;
		if (!el) return;
		const observer = new ResizeObserver(() => setFullHeight(el.offsetHeight));
		observer.observe(el);
		return () => observer.disconnect();
	}, [show]);

	if (!show) return <></>;

	return (
		<div className="@container w-full flex justify-center bg-red-transparent">
			<div
				className={cn(
					"mt-4 mb-1 text-white rounded-[12px] relative text-[0.9em] max-w-180 overflow-hidden transition-all duration-400",
					"animate-banner-in",
					expanded ? "w-[95%] px-5 py-2.5" : "w-48 p-3",
				)}
				style={{
					background: `var(--banner-${type})`,
					height: expanded ? fullHeight + EXPANDED_PADDING_Y : COLLAPSED_HEIGHT,
				}}
			>
				<div
					className={cn(
						"cursor-pointer z-10 absolute right-0 top-1/2 -translate-y-1/2 p-1 transition-all duration-400 flex items-center h-full",
						expanded ? "rotate-0" : "-rotate-180",
					)}
					onClick={handleClick}
				>
					<BiChevronUp size={30} />
				</div>
				<div
					className={cn(
						" h-full relative flex items-center text-left transition-all duration-400",
						expanded ? "w-[calc(100cqw-6em)]" : "w-full pr-2 justify-center",
					)}
				>
					{/* Fixed at the expanded content width, so its height doesn't change while the banner's width animates. */}
					<div
						ref={fullRef}
						className={cn(
							"absolute transition-all duration-400",
							expanded ? "opacity-100" : "opacity-0",
						)}
					>
						{full}
					</div>
					<div
						className={cn(
							"absolute transition-all duration-400",
							expanded ? "opacity-0" : "opacity-100",
						)}
					>
						{summary}
					</div>
				</div>
			</div>
		</div>
	);
}
