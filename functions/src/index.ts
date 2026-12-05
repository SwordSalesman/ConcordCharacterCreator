import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { logger, setGlobalOptions } from "firebase-functions";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { google } from "googleapis";

// Start writing functions
// https://firebase.google.com/docs/functions/typescript

// For cost control, you can set the maximum number of containers that can be
// running at the same time. This helps mitigate the impact of unexpected
// traffic spikes by instead downgrading performance. This limit is a
// per-function limit. You can override the limit for each function using the
// `maxInstances` option in the function's options, e.g.
// `onRequest({ maxInstances: 5 }, (req, res) => { ... })`.
// NOTE: setGlobalOptions does not apply to functions using the v1 API. V1
// functions should each use functions.runWith({ maxInstances: 10 }) instead.
// In the v1 API, each function can only serve one request per container, so
// this will be the maximum concurrent request count.
setGlobalOptions({ maxInstances: 2 });

initializeApp();

const gmailClientId = defineSecret("GMAIL_CLIENT_ID");
const gmailClientSecret = defineSecret("GMAIL_CLIENT_SECRET");
const gmailRefreshToken = defineSecret("GMAIL_REFRESH_TOKEN");

const APPROVAL_STATUSES = ["Approved", "Denied", "Archived"] as const;
type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];
type EmailStatus = "pending" | "sent" | "not sent" | "failed";

interface Approval {
	author: string;
	date: string;
	comment: string;
	status: ApprovalStatus;
	email: {
		status: EmailStatus;
		sentAt: string;
		failedAt: string;
		gmailMessageId: string | null;
	};
}

interface ApprovalInput {
	subjectUid: string;
	status: ApprovalStatus;
	comment: string;
	sendEmail: boolean;
}

function isApprovalInput(value: unknown): value is ApprovalInput {
	if (!value || typeof value !== "object") return false;

	const input = value as Record<string, unknown>;
	return (
		typeof input.subjectUid === "string" &&
		input.subjectUid.length > 0 &&
		typeof input.status === "string" &&
		(APPROVAL_STATUSES as readonly string[]).includes(input.status) &&
		typeof input.comment === "string"
	);
}

function encodeMimeBody(value: string): string {
	return (
		Buffer.from(value, "utf8")
			.toString("base64")
			.match(/.{1,76}/g)
			?.join("\r\n") ?? ""
	);
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>'"]/g, (character) => {
		const entities: Record<string, string> = {
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"'": "&#39;",
			'"': "&quot;",
		};
		return entities[character];
	});
}

function createCharacterSheetHtml(character: Record<string, unknown>): string {
	function removeNewLines(input?: string): string {
		if (!input) return "";
		return input.replace(/(?:\r\n|\r|\n)/g, ". ").replace(/"/g, "'");
	}

	const value = (field: unknown) => {
		if (field === undefined || field === null || field === "") return undefined;
		return escapeHtml(removeNewLines(String(field))).replace(/\r?\n/g, "<br>");
	};
	const field = (label: string, fieldValue: unknown) =>
		value(fieldValue)
			? `<p style="margin: 0 0 12px;">
                <strong>${label}</strong>
                <br />
                ${value(fieldValue)}
                </p>`
			: "";

	const investmentText =
		(character.invTier ? `Tier ${character.invTier}` : "") +
		(character.invOption ? ` ${character.invOption}` : "") +
		(character.investment ? ` ${character.investment}` : "") +
		(character.invTerritory ? ` in ${character.invTerritory}` : "") +
		(character.invRegion ? `, ${character.invRegion}` : "") +
		(character.invDiversify ? `, Diversified in ${character.invDiversify}` : "");

	return `<div style="border: 1px solid; border-radius: 8px; padding: 14px; padding-bottom: 6px; margin: 16px 8px; font-family: Georgia;">
        <p style="margin: 0 0 0px; font-size: 1.3em;"><strong>${character.heroName}</strong></p>
        <p style="margin: 0 0 8px;">
            <i>
                ${character.realm}
                ${character.archetype ? " ~ " + character.archetype : ""}
                ${character.culturalTag ? " ~ " + character.culturalTag : ""}
                ${character.grace ? " ~ " + character.grace : ""}
            </i>
        </p>

        ${field("Message to approver", character.comments)}

        ${field("Summits Attended", character.gamesPlayed)}
        ${field("Band", character.warband)}
        ${field("Sect", character.sect)}
        
        ${field("Investment", investmentText)}

        ${field("Skills", character.skills)}

        ${field("Spells", character.spells)}
        ${field("Crafts", character.crafts)}
        ${field("Starting Item", character.startingItem)}
        ${field("Potions", character.potions)}
        ${field("Ceremonies", character.ceremonies)}

        ${field("Backstory", character.backstory)}
        ${field("Investment Details", character.invDetails)}
        ${field("In Character Goals", character.icGoals)}
        ${field("Out of Character Goals", character.oocGoals)}
    </div>`;
}

function createEmailMessage({
	recipient,
	sender,
	character,
	status,
	comment,
}: {
	recipient: string;
	sender: string;
	character: Record<string, unknown>;
	status: ApprovalStatus;
	comment: string;
}): string {
	let subject = "Concord Character Submission";
	switch (status) {
		case "Approved":
			subject = "Approved - Concord Character Submission";
			break;
		case "Denied":
			subject = "Changes Requested - Concord Character Submission";
			break;
	}

	const charSheetHtml = createCharacterSheetHtml(character);
	const commentHtml = comment ? `<p>${escapeHtml(comment).replace(/\r?\n/g, "<br>")}</p>` : "";
	const html = `${commentHtml}<p>~~~~~~~~~</p><p>Here's the latest character you submitted:</p>${charSheetHtml}`;

	const rawMessage = [
		`To: ${recipient}`,
		`From: Player Support Team <${sender}>`,
		`Subject: ${subject}`,
		"MIME-Version: 1.0",
		'Content-Type: multipart/alternative; boundary="approval-boundary"',
		"",
		"--approval-boundary",
		'Content-Type: text/html; charset="UTF-8"',
		"Content-Transfer-Encoding: base64",
		"",
		encodeMimeBody(html),
		"--approval-boundary--",
	].join("\r\n");

	return Buffer.from(rawMessage).toString("base64url");
}

function getGmailErrorDetails(error: unknown): Record<string, unknown> {
	if (!(error instanceof Error)) return { error };

	const apiError = error as Error & {
		code?: unknown;
		response?: { status?: unknown; data?: unknown };
	};
	return {
		errorMessage: error.message,
		errorCode: apiError.code,
		httpStatus: apiError.response?.status,
		apiError: apiError.response?.data,
	};
}

export const submitApproval = onCall(
	{
		secrets: [gmailClientId, gmailClientSecret, gmailRefreshToken],
	},
	async (request) => {
		// Check if the request is authenticated
		if (!request.auth) {
			throw new HttpsError("unauthenticated", "Sign in is required.");
		}
		if (!isApprovalInput(request.data)) {
			throw new HttpsError("invalid-argument", "Invalid approval data.");
		}
		if (request.data.status !== "Approved" && request.data.comment.trim().length === 0) {
			throw new HttpsError(
				"invalid-argument",
				"Denied and archived approvals require a comment.",
			);
		}

		// Get the Firestore database instance and the reviewer's information to check if they're aactually a reviewer
		const database = getFirestore();
		const reviewerSnapshot = await database.doc(`users/${request.auth.uid}`).get();
		const reviewer = reviewerSnapshot.data();
		if (typeof reviewer?.role !== "number" || reviewer.role < 3) {
			throw new HttpsError("permission-denied", "Administrator access is required.");
		}

		// Get the hero submission they're reviewing
		const characterReference = database.doc(`characters/${request.data.subjectUid}`);
		const approvalReference = database.doc(`approvals/${request.data.subjectUid}`);
		const characterSnapshot = await characterReference.get();
		if (!characterSnapshot.exists) {
			throw new HttpsError("not-found", "Character submission not found.");
		}

		const character = characterSnapshot.data();
		if (!character || typeof character !== "object") {
			throw new HttpsError("not-found", "Character submission not found.");
		}
		if (typeof character.email !== "string" || !character.email) {
			throw new HttpsError(
				"failed-precondition",
				"Character submission has no email address.",
			);
		}
		if (typeof character.heroName !== "string" || !character.heroName) {
			throw new HttpsError("failed-precondition", "Character submission has no hero name.");
		}

		// First we set the approval for the character submission
		const shouldSendEmail = request.data.sendEmail;
		const date = new Date().toISOString();
		const approval: Approval = {
			author: typeof reviewer.name === "string" ? reviewer.name : "Player Support Team",
			date,
			comment: request.data.comment,
			status: request.data.status,
			email: {
				status: shouldSendEmail ? "pending" : "not sent",
				sentAt: "",
				failedAt: "",
				gmailMessageId: null,
			},
		};

		await database.runTransaction(async (transaction) => {
			transaction.set(approvalReference, approval);
			transaction.update(characterReference, { changes: null });
		});

		if (!shouldSendEmail) {
			return {
				approval,
			};
		}

		// Then we attempt to send the approval email to the player's email address
		try {
			const oauthClient = new google.auth.OAuth2(
				gmailClientId.value(),
				gmailClientSecret.value(),
			);
			oauthClient.setCredentials({ refresh_token: gmailRefreshToken.value() });
			const gmail = google.gmail({ version: "v1", auth: oauthClient });
			const profile = await gmail.users.getProfile({ userId: "me" });
			const sender = profile.data.emailAddress;
			if (!sender) throw new Error("The authorized Gmail account has no email address.");

			const result = await gmail.users.messages.send({
				userId: "me",
				requestBody: {
					raw: createEmailMessage({
						recipient: character.email,
						sender,
						character: character,
						status: request.data.status,
						comment: request.data.comment,
					}),
				},
			});

			const email = {
				...approval.email,
				status: "sent",
				sentAt: new Date().toISOString(),
				gmailMessageId: result.data.id ?? null,
			};
			await approvalReference.update({ email });
			return { approval: { ...approval, email } };
		} catch (error) {
			const errorDetails = getGmailErrorDetails(error);
			logger.error("Approval email failed to send", {
				subjectUid: request.data.subjectUid,
				...errorDetails,
			});
			const email = {
				...approval.email,
				status: "failed",
				failedAt: new Date().toISOString(),
			};
			await approvalReference.update({ email });
			return { approval: { ...approval, email } };
		}
	},
);

const THRONE_LEADERBOARD_COLLECTION = "herbGardenScores";
const THRONE_LEADERBOARD_CACHE_PATH = "public/herbGardenTop10";
const THRONE_LEADERBOARD_SIZE = 10;
// Nobody can legitimately reach the Throne faster than this; rejects garbage/obviously-spoofed submissions.
const MIN_THRONE_TIME_MS = 30_000;

interface ThroneLeaderboardEntry {
	uid: string;
	displayName: string;
	timeMs: number;
	achievedAt: string;
}

interface ClaimThroneInput {
	timeMs: number;
}

function isClaimThroneInput(value: unknown): value is ClaimThroneInput {
	if (!value || typeof value !== "object") return false;

	const input = value as Record<string, unknown>;
	return (
		typeof input.timeMs === "number" &&
		Number.isFinite(input.timeMs) &&
		input.timeMs >= MIN_THRONE_TIME_MS
	);
}

export const claimThrone = onCall(async (request) => {
	if (!request.auth) {
		throw new HttpsError("unauthenticated", "Sign in is required.");
	}
	if (!isClaimThroneInput(request.data)) {
		throw new HttpsError("invalid-argument", "Invalid throne claim time.");
	}

	const uid = request.auth.uid;
	const timeMs = Math.floor(request.data.timeMs);
	const database = getFirestore();

	// Only ever keep one entry per player: their personal best (lowest) time.
	const scoreReference = database.doc(`${THRONE_LEADERBOARD_COLLECTION}/${uid}`);
	const scoreSnapshot = await scoreReference.get();
	const existingBest = scoreSnapshot.data() as ThroneLeaderboardEntry | undefined;
	const isNewBest = !existingBest || timeMs < existingBest.timeMs;
	const bestTimeMs = isNewBest ? timeMs : existingBest.timeMs;
	const achievedAt = new Date().toISOString();

	if (isNewBest) {
		const userSnapshot = await database.doc(`users/${uid}`).get();
		const userRecordName = userSnapshot.data()?.name;
		const displayName =
			(typeof userRecordName === "string" && userRecordName) ||
			request.auth.token.name ||
			"Anonymous Player";

		const entry: ThroneLeaderboardEntry = { uid, displayName, timeMs, achievedAt };
		await scoreReference.set(entry);
	}

	const betterScoresSnapshot = await database
		.collection(THRONE_LEADERBOARD_COLLECTION)
		.where("timeMs", "<", bestTimeMs)
		.count()
		.get();
	const rank = betterScoresSnapshot.data().count + 1;

	// The cached top 10 only needs recomputing when this result could plausibly change it.
	const top10Reference = database.doc(THRONE_LEADERBOARD_CACHE_PATH);
	const top10Snapshot = await top10Reference.get();
	const cachedEntries = (top10Snapshot.data()?.entries ?? []) as ThroneLeaderboardEntry[];
	const worstCachedTimeMs = cachedEntries[cachedEntries.length - 1]?.timeMs;
	const shouldRefreshTop10 =
		isNewBest &&
		(cachedEntries.length < THRONE_LEADERBOARD_SIZE ||
			worstCachedTimeMs === undefined ||
			bestTimeMs < worstCachedTimeMs);

	let top10 = cachedEntries;
	if (shouldRefreshTop10) {
		const leaderboardSnapshot = await database
			.collection(THRONE_LEADERBOARD_COLLECTION)
			.orderBy("timeMs", "asc")
			.limit(THRONE_LEADERBOARD_SIZE)
			.get();
		top10 = leaderboardSnapshot.docs.map((doc) => doc.data() as ThroneLeaderboardEntry);
		await top10Reference.set({ entries: top10, updatedAt: achievedAt });
	}

	return { rank, top10 };
});

// export const helloWorld = onRequest((request, response) => {
//   logger.info("Hello logs!", {structuredData: true});
//   response.send("Hello from Firebase!");
// });

export const getBandMembers = onCall(async (request) => {
	if (!request.auth) {
		throw new HttpsError("unauthenticated", "Sign in is required.");
	}

	const database = getFirestore();

	if (!request.data.bandId) {
		throw new HttpsError("invalid-argument", "Band ID is required.");
	}

	// Get the caller's information to check if they're actually the Band owner OR a reviewer
	const userSnapshot = await database.doc(`users/${request.auth.uid}`).get();
	const user = userSnapshot.data();
	if (
		(typeof user?.role !== "number" || user.role < 3) &&
		request.auth.uid !== request.data.bandId
	) {
		throw new HttpsError("permission-denied", "Band owner or reviewer access is required.");
	}

	// Get the band submission they're reviewing
	const bandReference = database.doc(`bands/${request.data.bandId}`);
	const bandSnapshot = await bandReference.get();
	if (!bandSnapshot.exists) {
		throw new HttpsError("not-found", "Band submission not found.");
	}
	const band = bandSnapshot.data();
	const bandName = band?.name;

	if (!bandName) {
		throw new HttpsError("not-found", "Band name not found.");
	}

	const charactersCollection = database.collection("characters");
	const membersSnapshot = await charactersCollection.where("warband", "==", bandName).get();

	const members = membersSnapshot.docs.map((doc) => {
		const data = doc.data();
		return {
			id: doc.id,
			player: data.player,
			heroName: data.heroName,
		};
	});

	return members;
});
