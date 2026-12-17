import { describe, expect, it } from "vitest";
import type { FormState } from "@/context/formContext";
import { getDiversificationFromSummary } from "@/utils/data-helper";
import {
	applyFieldSideEffects,
	calculateAllowances,
	getChoiceForField,
	getHeroChoices,
	getUnspentRequiredSelections,
	normalizeFormState,
} from "@/utils/form-rules";

function form(overrides: Partial<FormState> = {}): FormState {
	return {
		gamesPlayed: 0,
		invTier: 1,
		skills: [],
		spells: [],
		crafts: [],
		potions: [],
		ceremonies: [],
		changes: [],
		...overrides,
	};
}

describe("allowances", () => {
	it("starts with 8 XP and no skill-gated slots", () => {
		expect(calculateAllowances(form())).toEqual({
			maximum: {
				xp: 8,
				spells: 0,
				ceremonies: 0,
				crafts: 0,
				potions: 0,
				invOption: 0,
				diversify: 0,
				startingItem: 0,
			},
			remaining: {
				xp: 8,
				spells: 0,
				ceremonies: 0,
				crafts: 0,
				potions: 0,
				invOption: 0,
				diversify: 0,
				startingItem: 0,
			},
		});
	});

	it("adds one XP per game and subtracts the cost of each learned skill tier", () => {
		const state = form({
			gamesPlayed: 3,
			skills: ["Magus", "Additional Mana (1)", "Additional Mana (2)"],
		});
		expect(calculateAllowances(state)).toMatchObject({
			maximum: { xp: 11 },
			remaining: { xp: 5 },
		});
	});

	it("counts extra spell, craft, recipe and ceremony tiers", () => {
		// Ceremony capacity is still calculated, though ceremonies themselves are no longer tracked.
		const state = form({
			skills: [
				"Magus",
				"Additional Spell (1)",
				"Additional Spell (2)",
				"Artisan",
				"Extra Craft (1)",
				"Apothecary",
				"Extra Recipe (1)",
				"Extra Recipe (2)",
				"Faithful (Anarch)",
				"Divine Invoker (Anarch) (1)",
				"Additional Mastery (Anarch) (1)",
				"Additional Mastery (Anarch) (2)",
			],
		});
		expect(calculateAllowances(state).maximum).toMatchObject({
			spells: 4,
			crafts: 7,
			potions: 7,
			ceremonies: 3,
			startingItem: 1,
		});
	});

	it("counts mandatory choices against capacity and gives Crow Doktors one extra potion slot", () => {
		const state = normalizeFormState(
			form({
				skills: ["Magus", "Artisan", "Apothecary"],
				archetype: "Crow Doktor",
			}),
		);
		expect(calculateAllowances(state).remaining).toMatchObject({
			spells: 1,
			crafts: 4,
			potions: 3,
		});
	});

	it("gives Crow Doktors without Apothecary no potion slots, so Potions is not required", () => {
		const state = normalizeFormState(form({ archetype: "Crow Doktor" }));
		const { maximum, remaining } = calculateAllowances(state);
		expect(state.potions).toEqual([]);
		expect(maximum.potions).toBe(0);
		expect(remaining.potions).toBe(0);
		expect(getUnspentRequiredSelections(remaining)).not.toContain("Potions");
	});

	it("requires a Crow Doktor with Apothecary to fill the remaining potion slots", () => {
		const state = normalizeFormState(
			form({ skills: ["Apothecary"], archetype: "Crow Doktor" }),
		);
		const { maximum, remaining } = calculateAllowances(state);
		expect(state.potions).toEqual(["Al-Asah's Antidote"]);
		expect(maximum.potions).toBe(4);
		expect(remaining.potions).toBe(3);
		expect(getUnspentRequiredSelections(remaining)).toContain("Potions");
	});

	it("requires all spell, craft and potion selections but leaves ceremonies optional", () => {
		expect(
			getUnspentRequiredSelections({
				xp: 0,
				spells: 1,
				crafts: 2,
				potions: 1,
				ceremonies: 4,
				invOption: 0,
				diversify: 0,
				startingItem: 0,
			}),
		).toEqual(["Spells", "Crafts", "Potions"]);
		expect(
			getUnspentRequiredSelections({
				xp: 0,
				spells: 0,
				crafts: 0,
				potions: 0,
				ceremonies: 4,
				invOption: 0,
				diversify: 0,
				startingItem: 0,
			}),
		).toEqual([]);
	});

	it("allows one investment variant and one diversification", () => {
		expect(
			calculateAllowances(
				form({
					investment: "Mine",
					invOption: "Bloodglass",
				}),
			),
		).toMatchObject({
			maximum: { invOption: 1, diversify: 0 },
			remaining: { invOption: 0 },
		});
		expect(
			calculateAllowances(
				form({
					investment: "Business",
					invTier: 4,
					invDiversify: "Bloodglass",
				}),
			),
		).toMatchObject({
			maximum: { invOption: 0, diversify: 1 },
			remaining: { diversify: 0 },
		});
		expect(calculateAllowances(form({ investment: "Mine" })).maximum.diversify).toBe(0);
	});

	// validateForm blocks submission while either of these is above 0.
	it("leaves a mandatory variant or diversification outstanding until one is picked", () => {
		for (const investment of ["Wilderness", "Mine"]) {
			expect(calculateAllowances(form({ investment })).remaining).toMatchObject({
				invOption: 1,
				diversify: 0,
			});
		}
		for (const investment of ["Business", "Farm"]) {
			expect(calculateAllowances(form({ investment })).remaining).toMatchObject({
				invOption: 0,
				diversify: 1,
			});
		}
		expect(calculateAllowances(form({ investment: "Military" })).remaining).toMatchObject({
			invOption: 0,
			diversify: 0,
		});
	});
});

describe("skill rules", () => {
	it("rejects a skill without its prerequisite", () => {
		expect(getChoiceForField(form(), "skills", "Arcane Savant")).toMatchObject({
			canSelect: false,
			selectReason: "Prerequisite missing: 'Magus'",
		});
		expect(
			getChoiceForField(form({ skills: ["Magus"] }), "skills", "Arcane Savant"),
		).toMatchObject({ canSelect: true });
	});

	it("rejects mutually exclusive skills", () => {
		const state = form({ skills: ["Magus", "Arcane Savant"] });
		expect(getChoiceForField(state, "skills", "Swordmage")).toMatchObject({
			canSelect: false,
			selectReason: "Conflicts with 'Arcane Savant'",
		});
	});

	it("allows Faithful in two Spheres but not a third", () => {
		const one = form({ gamesPlayed: 1, skills: ["Faithful (Lumos)"] });
		expect(getChoiceForField(one, "skills", "Faithful (Arcadian)")).toMatchObject({
			canSelect: true,
		});

		const two = applyFieldSideEffects(
			{ ...one, skills: ["Faithful (Lumos)", "Faithful (Arcadian)"] },
			"skills",
		);
		expect(two.skills).toEqual(["Faithful (Lumos)", "Faithful (Arcadian)"]);
		expect(getChoiceForField(two, "skills", "Faithful (Cervitas)")).toMatchObject({
			canSelect: false,
			selectReason: "Cannot take Faithful in more than two Spheres",
		});
	});

	it.each([
		{ gamesPlayed: 0, allowed: false },
		{ gamesPlayed: 1, allowed: true },
	])(
		"enforces the exact -10 XP selection boundary with $gamesPlayed games",
		({ gamesPlayed, allowed }) => {
			const state = form({
				gamesPlayed,
				skills: ["Magus", "Artisan", "Apothecary", "Archer", "Bulwark", "Deathless"],
			});
			expect(getChoiceForField(state, "skills", "Get it Together")).toMatchObject({
				canSelect: allowed,
			});
		},
	);

	it("offers the next tier only after its previous tier is learned", () => {
		const state = form({ skills: ["Juggernaut (1)"] });
		expect(getChoiceForField(state, "skills", "Juggernaut (2)")).toMatchObject({
			canSelect: true,
		});
		expect(getChoiceForField(state, "skills", "Juggernaut (3)")).toBeUndefined();
	});

	it("recursively prunes dependent tiers when their base skill is removed", () => {
		const state = form({
			skills: ["Additional Mana (1)", "Additional Mana (2)", "Additional Mana (3)", "Archer"],
		});
		expect(normalizeFormState(state).skills).toEqual(["Archer"]);
	});

	it("removes unknown and duplicate skills", () => {
		expect(
			normalizeFormState(
				form({
					skills: ["Magus", "Magus", "Not a skill"],
				}),
			).skills,
		).toEqual(["Magus"]);
	});

	it("prunes the latest-added skills beyond the overspend floor", () => {
		const state = form({
			skills: [
				"Magus",
				"Artisan",
				"Apothecary",
				"Archer",
				"Bulwark",
				"Deathless",
				"Get it Together",
			],
		});
		expect(normalizeFormState(state).skills).toEqual([
			"Magus",
			"Artisan",
			"Apothecary",
			"Archer",
			"Bulwark",
			"Deathless",
		]);
	});
});

describe("skill-gated options", () => {
	it("retains Channel Waystone before optional spells and removes excess and unknown spells", () => {
		const state = normalizeFormState(
			form({
				skills: ["Magus"],
				spells: ["Not a spell", "Heal", "Detect Magic", "Heal"],
			}),
		);
		expect(state.spells).toEqual(["Channel Waystone", "Heal"]);
		expect(getChoiceForField(state, "spells", "Channel Waystone")).toMatchObject({
			selected: true,
			canRemove: false,
		});
		expect(getChoiceForField(state, "spells", "Heal")).toMatchObject({
			selected: true,
			canRemove: true,
		});
		expect(getChoiceForField(state, "spells", "Detect Magic")).toMatchObject({
			canSelect: false,
		});
	});

	it("retains Artisans Oil before optional crafts at capacity", () => {
		const state = normalizeFormState(
			form({
				skills: ["Artisan"],
				crafts: [
					"Battleplate",
					"Bonebreaker",
					"Boulders Staff",
					"Clerics Mace",
					"Death Icon",
				],
			}),
		);
		expect(state.crafts).toEqual([
			"Artisans Oil",
			"Battleplate",
			"Bonebreaker",
			"Boulders Staff",
			"Clerics Mace",
		]);
		expect(getChoiceForField(state, "crafts", "Artisans Oil")).toMatchObject({
			selected: true,
			canRemove: false,
		});
	});

	it("clears options and the starting item when their skills are absent", () => {
		const state = normalizeFormState(
			form({
				spells: ["Channel Waystone"],
				crafts: ["Battleplate"],
				potions: ["Al-Asah's Antidote"],
				ceremonies: ["Freedom of the Soul"],
				startingItem: "Battleplate",
			}),
		);
		expect(state).toMatchObject({
			spells: [],
			crafts: [],
			potions: [],
			ceremonies: [],
			startingItem: undefined,
		});
		expect(getHeroChoices(state)).toMatchObject({
			spells: [],
			crafts: [],
			potions: [],
			ceremonies: [],
			startingItems: [],
		});
	});

	it.each([
		{ selectedCrafts: ["Battleplate"], startingItem: "Battleplate", expected: "Battleplate" },
		{ selectedCrafts: [], startingItem: "Battleplate", expected: undefined },
		{ selectedCrafts: ["Not a craft"], startingItem: "Not a craft", expected: undefined },
		{
			selectedCrafts: ["Apprentices Reliquary"],
			startingItem: "Apprentices Reliquary",
			expected: undefined,
		},
	])(
		"requires the starting item to be a known selected craft: $startingItem / $selectedCrafts",
		({ selectedCrafts, startingItem, expected }) => {
			expect(
				normalizeFormState(
					form({
						skills: ["Artisan"],
						crafts: selectedCrafts,
						startingItem,
					}),
				).startingItem,
			).toBe(expected);
		},
	);

	it.each([
		{ realm: "Lerona Mere" as const, archetype: undefined, allowed: true },
		{ realm: "Andash" as const, archetype: "Crow Doktor", allowed: true },
		{ realm: "Andash" as const, archetype: undefined, allowed: false },
	])(
		"allows restricted potions by realm OR archetype: $realm / $archetype",
		({ realm, archetype, allowed }) => {
			const state = form({
				skills: ["Apothecary"],
				realm,
				archetype,
				potions: ["Boarders Breath"],
			});
			expect(getChoiceForField(state, "potions", "Boarders Breath")).toMatchObject({
				canSelect: true,
				selected: true,
			});
			expect(normalizeFormState(state).potions.includes("Boarders Breath")).toBe(allowed);
			expect(
				getChoiceForField({ ...state, potions: [] }, "potions", "Boarders Breath"),
			).toMatchObject({ canSelect: allowed });
		},
	);

	it("keeps the Crow Doktor's mandatory potion ahead of optional recipes", () => {
		const state = normalizeFormState(
			form({
				skills: ["Apothecary"],
				archetype: "Crow Doktor",
				potions: ["Arcmages Spirit", "Charr", "Boarders Breath", "Stormseeker"],
			}),
		);
		expect(state.potions).toEqual([
			"Al-Asah's Antidote",
			"Arcmages Spirit",
			"Charr",
			"Boarders Breath",
		]);
		expect(getChoiceForField(state, "potions", "Al-Asah's Antidote")).toMatchObject({
			canRemove: false,
		});
	});

	it("removes all ceremonies and offers none, as ceremonies are no longer tracked", () => {
		const state = normalizeFormState(
			form({
				skills: ["Faithful (Anarch)", "Divine Invoker (Anarch) (1)"],
				ceremonies: ["Not a ceremony", "Freedom of the Soul", "Anarchic Missive"],
			}),
		);
		expect(state.ceremonies).toEqual([]);
		expect(getHeroChoices(state).ceremonies).toEqual([]);
	});
});

describe("investment rules", () => {
	it("migrates a legacy tiered diversification to its first resource on load", () => {
		const state = normalizeFormState(
			form({
				gamesPlayed: 1,
				investment: "Business",
				invTier: 4,
				invDiversify: getDiversificationFromSummary("Bloodglass (2), Essencite (1)"),
			}),
		);
		expect(state.invDiversify).toBe("Bloodglass");
		expect(calculateAllowances(state).remaining.diversify).toBe(0);
	});

	it("keeps the diversification when the investment tier changes", () => {
		const state = applyFieldSideEffects(
			form({
				gamesPlayed: 1,
				investment: "Business",
				invTier: 1,
				invDiversify: "Bloodglass",
			}),
			"invTier",
		);
		expect(state.invDiversify).toBe("Bloodglass");
	});

	it.each([
		{ gamesPlayed: 0, invTier: 0, expected: 1 },
		{ gamesPlayed: 0, invTier: 9, expected: 1 },
		{ gamesPlayed: 1, invTier: -1, expected: 0 },
		{ gamesPlayed: 1, invTier: 11, expected: 10 },
		{ gamesPlayed: 1, invTier: 3.9, expected: 3 },
		{ gamesPlayed: 1, invTier: Number.NaN, expected: 1 },
	])(
		"normalizes tier $invTier after $gamesPlayed games to $expected",
		({ gamesPlayed, invTier, expected }) => {
			expect(normalizeFormState(form({ gamesPlayed, invTier })).invTier).toBe(expected);
		},
	);

	it("clears all dependent fields when an investment is destroyed", () => {
		const state = normalizeFormState(
			form({
				gamesPlayed: 1,
				invTier: 0,
				investment: "Business",
				invOption: "Bloodglass",
				invRegion: "Mukarrem",
				invTerritory: "The Salt Road",
				invDiversify: "Bloodglass",
			}),
		);
		expect(state).toMatchObject({
			investment: undefined,
			invOption: undefined,
			invRegion: undefined,
			invTerritory: undefined,
			invDiversify: undefined,
		});
		expect(getChoiceForField(state, "investment", "Business")).toMatchObject({
			canSelect: false,
		});
	});

	it.each([
		{ invRegion: "Mukarrem", allowed: true },
		{ invRegion: "The Tribelands", allowed: false },
	])("allows Naval only in coastal regions: $invRegion", ({ invRegion, allowed }) => {
		const state = form({ invRegion });
		expect(getChoiceForField(state, "investment", "Naval")).toMatchObject({
			canSelect: allowed,
		});
		expect(normalizeFormState({ ...state, investment: "Naval" }).investment).toBe(
			allowed ? "Naval" : undefined,
		);
		expect(
			getChoiceForField(form({ investment: "Naval" }), "invRegion", invRegion),
		).toMatchObject({ canSelect: allowed });
	});

	it.each([
		{ invRegion: "Mukarrem", invTerritory: "The Priado Expanse", allowed: true },
		{ invRegion: "Mukarrem", invTerritory: "The Salt Road", allowed: true },
		{ invRegion: "Mukarrem", invTerritory: "Mitricasa Rise", allowed: false },
		{ invRegion: "Lerona Mere", invTerritory: "Legend City", allowed: true },
		{ invRegion: "Lerona Mere", invTerritory: "Est Speranza", allowed: true },
		{ invRegion: "Lerona Mere", invTerritory: "Madre Campo", allowed: false },
		{ invRegion: "Lerona Mere", invTerritory: "The Riverlands", allowed: false },
		{ invRegion: "Mancante Terra", invTerritory: "Marepato", allowed: true },
		{ invRegion: "Mancante Terra", invTerritory: "Plateau of the Gods", allowed: true },
		{ invRegion: "Mancante Terra", invTerritory: "La Dove Dormani", allowed: true },
		{ invRegion: "Mancante Terra", invTerritory: "Boisombre", allowed: false },
		{ invRegion: "Bolsterlee", invTerritory: "Bayward North", allowed: true },
		{ invRegion: "Bolsterlee", invTerritory: "Bayward South", allowed: true },
		{ invRegion: "Bolsterlee", invTerritory: "Highward", allowed: false },
		{ invRegion: "Bolsterlee", invTerritory: "The Bailite Woods", allowed: false },
	])(
		"requires coastal territory for Naval: $invTerritory",
		({ invRegion, invTerritory, allowed }) => {
			const state = form({ invRegion, invTerritory });
			expect(getChoiceForField(state, "investment", "Naval")).toMatchObject({
				canSelect: allowed,
			});
			expect(
				getChoiceForField(
					form({ investment: "Naval", invRegion }),
					"invTerritory",
					invTerritory,
				),
			).toMatchObject({ canSelect: allowed });
			expect(
				getChoiceForField(
					form({ investment: "Mine", invRegion }),
					"invTerritory",
					invTerritory,
				),
			).toMatchObject({ canSelect: true });
			expect(normalizeFormState({ ...state, investment: "Naval" })).toMatchObject({
				investment: allowed ? "Naval" : undefined,
				invTerritory,
			});
		},
	);

	it("keeps incomplete Naval selections and removes territories from the wrong region", () => {
		expect(normalizeFormState(form({ investment: "Naval" })).investment).toBe("Naval");
		expect(
			normalizeFormState(form({ investment: "Naval", invRegion: "Mukarrem" })),
		).toMatchObject({ investment: "Naval", invRegion: "Mukarrem", invTerritory: undefined });
		expect(
			normalizeFormState(
				form({
					investment: "Naval",
					invRegion: "Mukarrem",
					invTerritory: "Legend City",
				}),
			),
		).toMatchObject({ investment: "Naval", invRegion: "Mukarrem", invTerritory: undefined });
	});

	it("removes variants and territories that do not belong to their parents", () => {
		expect(
			normalizeFormState(
				form({
					investment: "Mine",
					invOption: "Hartwood",
					invRegion: "Mukarrem",
					invTerritory: "True Wilds",
				}),
			),
		).toMatchObject({ invOption: undefined, invTerritory: undefined });
		expect(
			normalizeFormState(
				form({
					investment: "Mine",
					invOption: "Bloodglass",
					invRegion: "Mukarrem",
					invTerritory: "The Salt Road",
				}),
			),
		).toMatchObject({ invOption: "Bloodglass", invTerritory: "The Salt Road" });
	});

	it("offers one diversification from the investment's resources at any positive tier", () => {
		const state = form({ investment: "Business" });
		expect(getHeroChoices(state).diversifyOptions.map((choice) => choice.value.name)).toEqual([
			"Forgesteel",
			"Sun's Iron",
			"Bloodglass",
			"Essencite",
		]);
		expect(getChoiceForField(state, "invDiversify", "Bloodglass")).toMatchObject({
			canSelect: true,
		});
		expect(getHeroChoices(form({ investment: "Mine" })).diversifyOptions).toEqual([]);

		const chosen = { ...state, invDiversify: "Bloodglass" };
		expect(getChoiceForField(chosen, "invDiversify", "Essencite")).toMatchObject({
			canSelect: false,
		});
	});

	it("removes a diversification that does not belong to the investment", () => {
		expect(
			normalizeFormState(form({ investment: "Business", invDiversify: "Hartwood" })),
		).toMatchObject({ invDiversify: undefined });
		expect(
			normalizeFormState(form({ investment: "Farm", invDiversify: "Hartwood" })),
		).toMatchObject({ invDiversify: "Hartwood" });
		expect(
			normalizeFormState(form({ investment: "Mine", invDiversify: "Bloodglass" })),
		).toMatchObject({ invDiversify: undefined });
	});
});

describe("form field side effects", () => {
	it("clears the archetype and cultural tag on realm change", () => {
		expect(
			applyFieldSideEffects(
				form({
					realm: "Andash",
					archetype: "Crow Doktor",
					culturalTag: "Noble Knight",
				}),
				"realm",
			),
		).toMatchObject({
			archetype: undefined,
			culturalTag: undefined,
			changes: ["realm"],
		});
	});

	it("clears variant and diversification on investment change", () => {
		expect(
			applyFieldSideEffects(
				form({
					investment: "Business",
					invDiversify: "Bloodglass",
				}),
				"investment",
			),
		).toMatchObject({ invDiversify: undefined });
		expect(
			applyFieldSideEffects(
				form({
					investment: "Mine",
					invOption: "Bloodglass",
				}),
				"investment",
			),
		).toMatchObject({ invOption: undefined });
	});

	it("clears the territory on region change even when the territory would still be valid", () => {
		expect(
			applyFieldSideEffects(
				form({
					invRegion: "Mukarrem",
					invTerritory: "The Salt Road",
				}),
				"invRegion",
			).invTerritory,
		).toBeUndefined();
	});

	it("normalizes dependent options on skill changes", () => {
		expect(applyFieldSideEffects(form({ spells: ["Heal"] }), "skills")).toMatchObject({
			spells: [],
			changes: ["skills"],
		});
	});

	it("tracks text edits once without pruning unrelated game choices", () => {
		const state = form({ heroName: "A hero", spells: ["Heal"], changes: ["heroName"] });
		expect(applyFieldSideEffects(state, "heroName")).toEqual(state);
	});

	it("does not mutate input state and normalization is idempotent", () => {
		const state = form({
			gamesPlayed: 1,
			skills: ["Magus", "Artisan", "Apothecary"],
			archetype: "Crow Doktor",
			spells: ["Heal"],
			crafts: ["Battleplate"],
			investment: "Business",
			invTier: 3,
			invDiversify: "Bloodglass",
		});
		const before = structuredClone(state);
		const normalized = normalizeFormState(state);
		expect(normalizeFormState(normalized)).toEqual(normalized);
		applyFieldSideEffects(state, "realm");
		expect(state).toEqual(before);
	});
});
