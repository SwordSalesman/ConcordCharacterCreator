import {
	PATH_APPROVALS,
	PATH_DOWNTIME,
	PATH_DOWNTIME_MANAGE,
	PATH_GROUPS,
	PATH_HERB_GARDEN,
	PATH_HERO,
	PATH_PRIVACY,
	PATH_RESET_PASSWORD,
} from "@/utils/constants";
import Head from "next/head";
import { useRouter } from "next/router";

export function PageMeta() {
	const { pathname } = useRouter();

	const pathDetails: Record<
		string,
		{
			name?: string;
			description?: string;
			index?: boolean;
		}
	> = {
		["/"]: {
			index: true,
		},
		[PATH_HERO]: {
			name: "Concord Character Creator",
			description: "Build your Hero for Perth's Concord LARP and submit it for approval.",
			index: true,
		},
		[PATH_GROUPS]: {
			name: "Group Submissions",
			description: "Submit your Band or Sect for Perth's Concord LARP.",
			index: true,
		},
		[PATH_HERB_GARDEN]: {
			name: "Herb Garden",
			description: "Manage your humble Concordian apothecary operation in this minigame.",
			index: true,
		},
		[PATH_PRIVACY]: {
			name: "Privacy Policy",
			description: "How Waystone collects, uses and stores your information.",
		},
		"/maintenance": { name: "Maintenance" },
		[PATH_RESET_PASSWORD]: { name: "Reset Password" },
		[PATH_APPROVALS]: { name: "Approvals" },
		[PATH_DOWNTIME]: { name: "Downtime" },
		[PATH_DOWNTIME_MANAGE]: { name: "Manage Downtime" },
	};

	const name = pathDetails[pathname]?.name;

	const title = name ? `${name} | Waystone` : "Waystone | Concord LARP";
	const description =
		pathDetails[pathname]?.description ??
		"The Portal for Concordian Heroes. Build and submit your character for Perth's Concord LARP.";
	const url = "https://waystone.concordlarp.com";
	const image = `${url}/banner-waystone.jpg`;

	return (
		<Head>
			<title>{title}</title>
			<meta property="og:title" content={title} />
			<meta name="description" content={description} />
			<meta property="og:description" content={description} />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<meta property="og:image" content={image} />
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:image" content={image} />
			<meta property="og:type" content="website" />
			<meta property="og:url" content={url + pathname} />
			<meta property="og:site_name" content="Waystone" />
			<link rel="icon" href="/favicon.ico" />
			<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
			<link rel="manifest" href="/manifest.json" />
			<meta name="theme-color" media="(prefers-color-scheme: light)" content="#eef2f5" />
			<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#14191e" />
			{!!pathDetails[pathname]?.index && <link rel="canonical" href={url + pathname} />}
			{/* Google reads the site name, and the older name players still search for, from the home page only. */}
			{pathname === "/" && (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify({
							"@context": "https://schema.org",
							"@type": "WebSite",
							name: "Waystone",
							alternateName: "Concord Character Creator",
							url: `${url}/`,
						}),
					}}
				/>
			)}
			<meta
				name="robots"
				content={
					pathDetails[pathname]?.index
						? "index, follow, max-image-preview:large"
						: "noindex, nofollow"
				}
			/>
		</Head>
	);
}
