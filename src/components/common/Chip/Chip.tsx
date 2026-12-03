import toast from "react-hot-toast";
import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
	onClick?: () => void;
	selected?: boolean;
	skillstyle?: boolean;
	shadow?: boolean;
	inactive?: boolean;
	inactiveReason?: string;
}

export function ChipSkillWrapper({ children }: { children: React.ReactNode }) {
	return <div className="rounded-full border-solid border w-5 h-5 leading-4.5">{children}</div>;
}

export function Chip({
	children,
	onClick,
	selected,
	skillstyle,
	shadow,
	inactive,
	inactiveReason,
	className,
	...rest
}: ChipProps) {
	const handleClick = () => {
		if (!inactive && onClick) {
			onClick();
		} else if (inactiveReason) {
			toast(inactiveReason);
		}
	};

	// Tailwind classes
	const baseClasses =
		"flex justify-center items-center gap-1 font-sans border border-solid cursor-pointer  transition-colors duration-200";
	const radius = skillstyle ? "rounded-l-[20px] rounded-r-[8px]" : "rounded-lg";
	const shadowClass = shadow ? "shadow-md" : "";
	const bg = selected ? "bg-primary" : "bg-card";
	const colorClass = selected ? "text-primary-foreground" : "text-foreground";
	const interactive = `${
		inactive
			? "bg-muted text-muted-foreground"
			: "sm:hover:brightness-95 dark:hover:brightness-[120%] active:brightness-90 dark:active:brightness-[120%]"
	}`;

	// Responsive classes
	const responsive = "px-2.5 sm:px-1 py-1.5 sm:py-1 text-[0.92em]";

	return (
		<button
			type="button"
			className={`${baseClasses} ${radius} ${shadowClass} ${bg} ${colorClass} ${responsive} ${interactive} ${className}`}
			onClick={handleClick}
			{...rest}
		>
			{children}
		</button>
	);
}

// Removed styled-components. If you need SkillCost, use Tailwind classes in your JSX.
