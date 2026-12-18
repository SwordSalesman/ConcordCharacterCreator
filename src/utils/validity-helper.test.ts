import { describe, expect, it } from "vitest";
import { investmentTerritoryWarning } from "@/utils/validity-helper";

describe("investment territory warning", () => {
	it("warns only when The Salt Road is selected", () => {
		expect(investmentTerritoryWarning("The Salt Road")).toBeDefined();
		expect(investmentTerritoryWarning("Mitricasa Rise")).toBe("");
		expect(investmentTerritoryWarning()).toBe("");
	});
});
