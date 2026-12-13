import ContentWrapper from "@/components/layout/ContentWrapper";
import { PST_EMAIL } from "@/utils/constants";

const h2Style = "text-lg font-bold mt-4";
const listStyle = "list-disc pl-6 flex flex-col gap-1";

export default function PrivacyPolicy() {
	return (
		<ContentWrapper layout="medium" className="gap-2 leading-6 pb-10">
			<h1 className="text-2xl font-bold">Privacy Policy</h1>
			<p className="text-muted-foreground">Last updated: 13 December 2026</p>

			<p>
				Waystone is the character submission site for the Concord LARP. This page explains
				what information we collect, why, and who can see it.
			</p>

			<h2 className={h2Style}>What we collect</h2>
			<ul className={listStyle}>
				<li>
					<strong>Your account:</strong> your name and email address.
				</li>
				<li>
					<strong>Your submissions:</strong> everything you enter for your hero, Band or
					Sect, including backstory, goals and comments.
				</li>
				<li>
					<strong>Reviews:</strong> our reviewers&apos; decisions and comments on your
					submissions.
				</li>
				<li>
					<strong>Herb Garden:</strong> your best time, if you win the minigame.
				</li>
			</ul>

			<h2 className={h2Style}>Why we collect it</h2>
			<p>
				To run the game: to review and approve your hero, to contact you about your
				submission, and to help Bands and Sects organise.
			</p>

			<h2 className={h2Style}>Who can see it</h2>
			<ul className={listStyle}>
				<li>You can see your own submissions and reviews.</li>
				<li>
					Concord LARP reviewers can see all submissions, including your name and email,
					and may export them for running the game.
				</li>
				<li>
					The owner of your Band can see your name and hero name if your hero is listed in
					their Band.
				</li>
				<li>
					If you reach the Herb Garden top 10 and choose to submit your score to the
					leaderboard, your name and time are shown publicly.
				</li>
			</ul>
			<p>We don&apos;t sell your information or share it for marketing.</p>

			<h2 className={h2Style}>Emails</h2>
			<p>
				We may email you about your submission, for example when it has been reviewed. We
				don&apos;t send marketing emails.
			</p>

			<h2 className={h2Style}>Where it is stored</h2>
			<p>
				Your information is stored with Google Firebase, and review emails are sent through
				Gmail. The site itself is hosted on Cloudflare. These services may store data
				outside Australia.
			</p>

			<h2 className={h2Style}>Your browser</h2>
			<p>
				We store a few settings in your browser, such as your light or dark theme, dismissed
				banners and your Herb Garden save. Firebase also stores data in your browser to keep
				you signed in. We don&apos;t use analytics or advertising cookies.
			</p>

			<h2 className={h2Style}>How long we keep it</h2>
			<p>
				We keep your information while you have an account, or until you ask us to delete
				it.
			</p>

			<h2 className={h2Style}>Your choices</h2>
			<p>
				You can edit your hero at any time. To see the information we hold about you,
				correct it, or have your account and submissions deleted, email us at{" "}
				<a href={`mailto:${PST_EMAIL}`} className="underline">
					{PST_EMAIL}
				</a>
				.
			</p>

			<h2 className={h2Style}>Changes</h2>
			<p>If we change this policy, we&apos;ll update this page and the date at the top.</p>
		</ContentWrapper>
	);
}
