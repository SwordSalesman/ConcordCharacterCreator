import { getRegionRealm } from "./data-helper";
import { Realm } from "@/data/tables/realms";

/*
	Warning messages shown to the player. These never block a selection or a submission:
	hard rules (eligibility, capacity, required choices) live in form-rules.
*/

export function investmentRegionWarning({
	realm,
	investment,
	invRegion,
	invTerritory,
}: {
	realm?: Realm;
	investment?: string;
	invRegion: string;
	invTerritory?: string;
}) {
	if (!realm) {
		return "";
	}
	// Naval investments in territories with Ports ignore the realm region penalties
	if (investment === "Naval") {
		const portTerritories = ["Legend City", "Bayward South"];
		if (invTerritory && portTerritories.includes(invTerritory)) return "";
	}
	const invRealm = getRegionRealm(invRegion);
	if (realm !== invRealm) {
		return "Your investment is in a region not held by your Realm, so it will function at half capacity.";
	}
	return "";
}

export function investmentTerritoryWarning(invTerritory?: string) {
	return invTerritory === "The Salt Road"
		? "The Salt Road is no longer controlled by the Concord. Only select this territory if you have been explictly allowed to do so."
		: "";
}

export function xpWarning(remainingXp: number) {
	if (remainingXp < 0) {
		return `You have spent ${Math.abs(
			remainingXp,
		)} too much XP! If this is intentional, please provide an explanation in the final submission comments.`;
	}
	return "";
}

export function bandWarning({
	realm,
	warband,
	bands,
}: {
	realm?: string;
	warband?: string;
	bands: { realm: string; name: string }[];
}) {
	const realmicBands = bands.filter((b) => b.realm === realm).map((b) => b.name);
	const warbandInvalid = warband && !realmicBands.includes(warband);
	if (warbandInvalid) {
		return `Your warband "${warband}" is not registered or is spelled incorrectly. Please choose a new option.`;
	}
	return "";
}
