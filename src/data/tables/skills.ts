export interface Skill {
	name: string;
	tree: string;
	cost: number;
	costExtra?: number;
	prereq?: string | null;
	exclusion?: string | null;
}

export const skills: Skill[] = [
	{
		name: "Additional Mana (1)",
		tree: "Magic",
		cost: 1,
		costExtra: 1,
		prereq: "Magus",
		exclusion: "Juggernaut (1)",
	},
	{
		name: "Additional Spell (1)",
		tree: "Magic",
		cost: 1,
		costExtra: 0,
		prereq: "Magus",
	},
	{
		name: "Arcane Savant",
		tree: "Magic",
		cost: 2,
		prereq: "Magus",
		exclusion: "Swordmage",
	},
	{
		name: "Bloodmage",
		tree: "Magic",
		cost: 3,
		prereq: "Arcane Savant",
		exclusion: "Spellweaver",
	},
	{
		name: "Spellweaver",
		tree: "Magic",
		cost: 3,
		prereq: "Arcane Savant",
		exclusion: "Bloodmage",
	},
	{
		name: "Swordmage",
		tree: "Magic",
		cost: 2,
		prereq: "Magus",
		exclusion: "Arcane Savant",
	},
	{
		name: "Arcane Guardian",
		tree: "Magic",
		cost: 3,
		prereq: "Swordmage",
		exclusion: "Battle Mage",
	},
	{
		name: "Battle Mage",
		tree: "Magic",
		cost: 3,
		prereq: "Swordmage",
		exclusion: "Arcane Guardian",
	},
	{
		name: "Magus",
		tree: "Magic",
		cost: 4,
	},
	{
		name: "Additional Energy (1)",
		tree: "Combat",
		cost: 1,
		costExtra: 1,
	},
	{
		name: "Archer",
		tree: "Combat",
		cost: 3,
	},
	{
		name: "Armoured",
		tree: "Combat",
		cost: 2,
	},
	{
		name: "Bladehand",
		tree: "Combat",
		cost: 2,
	},
	{
		name: "Bulwark",
		tree: "Combat",
		cost: 3,
	},
	{
		name: "Deathless",
		tree: "Combat",
		cost: 1,
	},
	{
		name: "Unstoppable",
		tree: "Combat",
		cost: 2,
		prereq: "Deathless",
	},
	{
		name: "Relentless",
		tree: "Combat",
		cost: 2,
		prereq: "Deathless",
	},
	{
		name: "Get it Together",
		tree: "Combat",
		cost: 3,
	},
	{
		name: "Hand-and-a-half",
		tree: "Combat",
		cost: 1,
		prereq: "Weaponmaster",
	},
	{
		name: "Juggernaut (1)",
		tree: "Combat",
		cost: 2,
		costExtra: 2,
		exclusion: "Additional Mana (1)",
	},
	{
		name: "Stay With Me",
		tree: "Combat",
		cost: 3,
	},
	{
		name: "Weaponmaster",
		tree: "Combat",
		cost: 2,
	},
	{
		name: "Mender",
		tree: "Surgical",
		cost: 2,
	},
	{
		name: "Surgeon",
		tree: "Surgical",
		cost: 4,
		prereq: "Mender",
	},
	{
		name: "Artisan",
		tree: "Crafting",
		cost: 3,
	},
	{
		name: "Apothecary",
		tree: "Crafting",
		cost: 3,
	},
	{
		name: "Mastercrafter",
		tree: "Crafting",
		cost: 3,
		prereq: "Artisan",
	},
	{
		name: "Extra Craft (1)",
		tree: "Crafting",
		cost: 1,
		costExtra: 0,
		prereq: "Artisan",
	},
	{
		name: "Extra Recipe (1)",
		tree: "Crafting",
		cost: 1,
		costExtra: 0,
		prereq: "Apothecary",
	},
	// Divine Lore Skills
	// These skills have special rules which are handles in form-rules rather than here
	// Lumos
	{
		name: "Faithful (Lumos)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Lumos) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Lumos)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Lumos) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Lumos) (1)",
	},
	// Arcadian
	{
		name: "Faithful (Arcadian)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Arcadian) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Arcadian)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Arcadian) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Arcadian) (1)",
	},
	// Cervitas
	{
		name: "Faithful (Cervitas)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Cervitas) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Cervitas)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Cervitas) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Cervitas) (1)",
	},
	// Panoply
	{
		name: "Faithful (Panoply)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Panoply) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Panoply)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Panoply) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Panoply) (1)",
	},
	// Stallia
	{
		name: "Faithful (Stallia)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Stallia) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Stallia)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Stallia) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Stallia) (1)",
	},
	// Anarch
	{
		name: "Faithful (Anarch)",
		tree: "Religious",
		cost: 1,
	},
	{
		name: "Divine Invoker (Anarch) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Anarch)",
		costExtra: 1,
	},
	{
		name: "Additional Mastery (Anarch) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Anarch) (1)",
	},
	{
		name: "Priest",
		tree: "Religious",
		cost: 2,
	},
];
