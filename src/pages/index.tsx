import { buttonVariants } from "@/components/common/Button/Button";
import ContentWrapper from "@/components/layout/ContentWrapper";
import useUserContext from "@/hooks/use-user-context";
import { fadeStripStyle } from "@/styles/Global";
import {
	PATH_APPROVALS,
	PATH_DOWNTIME,
	PATH_DOWNTIME_MANAGE,
	PATH_GROUPS,
	PATH_HERB_GARDEN,
	PATH_HERO,
	PATH_PRIVACY,
	PST_EMAIL,
} from "@/utils/constants";
import { copyText } from "@/utils/odd-jobs";
import { getSiteSettings } from "@/utils/settings";
import Link from "next/link";
import { FaStamp, FaUser, FaUsers } from "react-icons/fa";
import { GiScrollQuill } from "react-icons/gi";

export default function Home() {
	const { isAdmin, loading } = useUserContext();
	const siteSettings = getSiteSettings();

	return (
		<>
			{/* Fill the screen below the h-12 header, minus ContentWrapper's mb-6, so the footer link sits at the bottom. */}
			<ContentWrapper layout="narrow" className="gap-4 mb-0 min-h-[calc(100dvh-3.5rem)]">
				<div className={`mt-2 pt-3 pb-2 text-center ${fadeStripStyle}`}>
					<h1 className="text-3xl font-bold leading-6">Waystone</h1>
					<p className="text-xs text-muted-foreground italic leading-5 pt-1">
						The Portal for Concordian Heroes
					</p>
				</div>
				<p className="text-center">
					Waystone is the home of the Concord Character Creator. Use this site to submit
					your Hero and Player Groups for Concord LARP. You&apos;ll need to sign in to
					submit. If you run into an issue, get in touch at{" "}
					<i onClick={() => copyText(PST_EMAIL)}>{PST_EMAIL} (click to copy)</i>.
				</p>
				<div className="flex flex-col items-center justify-center gap-3">
					<Link href={PATH_HERO} className={buttonVariants({ size: "lg" })}>
						<FaUser className="size-6" />
						<p className="text-lg">Submit your Hero</p>
					</Link>
					{siteSettings.pages.groups && (
						<Link href={PATH_GROUPS} className={buttonVariants({ size: "lg" })}>
							<FaUsers className="size-6" />
							{/* <FaBanner */}
							<p className="text-lg">Submit your Group </p>
						</Link>
					)}
					{siteSettings.pages.downtime && (
						<Link href={PATH_DOWNTIME} className={buttonVariants({ size: "lg" })}>
							<GiScrollQuill className="size-6" />
							<p className="text-lg">Submit your Downtime</p>
						</Link>
					)}
				</div>
				{isAdmin && !loading && (
					<div
						className={`flex flex-col gap-3 mt-4 rounded-lg animate-in fade-in animation-duration-[300ms]`}
					>
						<p className={`text-sm text-center text-muted-foreground`}>
							Team functions
						</p>
						<div className="flex flex-col items-center justify-center gap-3 text-muted-foreground">
							<Link href={PATH_APPROVALS} className={buttonVariants({ size: "lg" })}>
								<FaStamp className="size-6" />
								<p className="text-lg">Hero Approvals</p>
							</Link>
							{siteSettings.pages.downtime && (
								<Link
									href={PATH_DOWNTIME_MANAGE}
									className={buttonVariants({ size: "lg" })}
								>
									<GiScrollQuill className="size-6" />
									<p className="text-lg">Manage Downtime</p>
								</Link>
							)}
						</div>
					</div>
				)}
				<Link
					href={PATH_PRIVACY}
					className="mt-auto pt-4 self-center text-xs text-muted-foreground hover:underline"
				>
					Privacy Policy
				</Link>
			</ContentWrapper>
			<Link
				href={PATH_HERB_GARDEN}
				className="fixed bottom-4 right-4 text-md p-0.5 rounded-sm"
			>
				🌱
			</Link>
		</>
	);
}
