import { describe, expect, it } from "vitest";
import {
	formatRankedName,
	getArrayFromSummary,
	getDiversificationFromSummary,
	getRankedSummaryFromArray,
	getSkillData,
	getSkillSummaryFromArray,
	getSkillsFromSummary,
	getSummaryFromArray,
	parseRankedName,
} from "@/utils/data-helper";

describe("ranked names", () => {
	it.each([
		{ input: "Juggernaut (3)", expected: { name: "Juggernaut", rank: 3 } },
		{ input: "Divine Lore Anarch (2)", expected: { name: "Divine Lore Anarch", rank: 2 } },
		{ input: "Leechbane (Ironblood Tonic)", expected: { name: "Leechbane (Ironblood Tonic)" } },
		{ input: "Name (with parentheses) (2)", expected: { name: "Name (with parentheses)", rank: 2 } },
		{ input: "Name (2) suffix", expected: { name: "Name (2) suffix" } },
	])("parses only trailing numeric ranks: $input", ({ input, expected }) => {
		expect(parseRankedName(input)).toEqual(expected);
	});

	it("formats ranked names", () => {
		expect(formatRankedName("Juggernaut", 2)).toBe("Juggernaut (2)");
	});
});

describe("summary conversion", () => {
	it("loads a single diversification as-is", () => {
		expect(getDiversificationFromSummary("Bloodglass")).toBe("Bloodglass");
	});

	it("migrates legacy tiered diversification summaries to the first resource without rank", () => {
		expect(getDiversificationFromSummary("Bloodglass (2)")).toBe("Bloodglass");
		expect(getDiversificationFromSummary(
			"Bloodglass (1), Bloodglass (2), Essencite (2)",
		)).toBe("Bloodglass");
	});

	it("compresses to the highest rank regardless of input order", () => {
		expect(getRankedSummaryFromArray([
			"Bloodglass (3)", "Bloodglass (1)", "Bloodglass (2)", "Bloodglass (3)", "Essencite (1)",
		])).toBe("Bloodglass (3), Essencite (1)");
	});

	it("does not interpret ordinary potion names as ranked selections", () => {
		const selections = ["Leechbane (Ironblood Tonic)", "Charr"];
		expect(getArrayFromSummary(getSummaryFromArray(selections)!)).toEqual(selections);
	});

	it("round-trips empty selections", () => {
		expect(getSummaryFromArray([])).toBe("");
		expect(getArrayFromSummary("")).toEqual([]);
		expect(getSkillsFromSummary("")).toEqual([]);
		expect(getRankedSummaryFromArray([])).toBe("");
		expect(getDiversificationFromSummary("")).toBeUndefined();
	});

	it("compresses skill tiers and expands them again, including names with parentheses", () => {
		const selections = [
			"Magus", "Additional Mana (1)", "Additional Mana (2)",
			"Additional Mastery (Anarch) (1)", "Additional Mastery (Anarch) (2)",
		];
		const summary = getSkillSummaryFromArray(selections);
		expect(summary).toBe("Magus, Additional Mana (2), Additional Mastery (Anarch) (2)");
		expect(getSkillsFromSummary(summary!)).toEqual(selections);
	});

	it("does not expand non-skill parentheses or unknown ranked names", () => {
		expect(getSkillsFromSummary("Unknown (3), Leechbane (Ironblood Tonic)"))
			.toEqual(["Unknown (3)", "Leechbane (Ironblood Tonic)"]);
	});
});

describe("skill lookup", () => {
	it("derives higher-rank cost and prerequisite from the base skill", () => {
		expect(getSkillData("Juggernaut (3)")).toMatchObject({
			name: "Juggernaut (3)", cost: 6, prereq: "Juggernaut (2)",
			exclusion: "Additional Mana (1)",
		});
	});

	it("keeps fixed-cost tiers at their base cost", () => {
		expect(getSkillData("Additional Spell (3)")).toMatchObject({
			cost: 1, prereq: "Additional Spell (2)",
		});
	});

	it("returns no skill for an unknown name", () => {
		expect(getSkillData("Not a skill")).toBeUndefined();
	});
});
