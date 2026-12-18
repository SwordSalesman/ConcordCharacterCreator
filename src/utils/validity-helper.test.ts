import { describe, expect, it } from "vitest";
import { investmentTerritoryWarning } from "@/utils/validity-helper";

describe("investment territory warning", () => {
	it("warns only when The Salt Road is selected", () => {
		expect(investmentTerritoryWarning("The Salt Road")).toBe(
			"The Salt Road is no longer controlled by the Concord. Only select this territory if you have been explictly allowed to do so.",
		);
		expect(investmentTerritoryWarning("Mitricasa Rise")).toBe("");
		expect(investmentTerritoryWarning()).toBe("");
	});
});
