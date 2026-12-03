import type { IconType } from "react-icons";
import { FaPrayingHands } from "react-icons/fa";
import {
	GiArmBandage,
	GiArmorVest,
	GiBandageRoll,
	GiBarbedStar,
	GiBleedingWound,
	GiBookmarklet,
	GiCheckedShield,
	GiChewedSkull,
	GiCrossedSwords,
	GiCrystalWand,
	GiEyeShield,
	GiFireBowl,
	GiFist,
	GiHammerDrop,
	GiHandBandage,
	GiIonicColumn,
	GiMagicPalm,
	GiMagicSwirl,
	GiPestleMortar,
	GiPiercingSword,
	GiPocketBow,
	GiPowerLightning,
	GiRollingEnergy,
	GiScalpel,
	GiSmallFire,
	GiSpartanHelmet,
	GiSpellBook,
	GiStrong,
	GiSwordBrandish,
	GiZeusSword,
} from "react-icons/gi";
import { ImEye } from "react-icons/im";
import { SiCurseforge } from "react-icons/si";

export interface Skill {
	name: string;
	tree: string;
	cost: number;
	costExtra?: number;
	prereq?: string | null;
	exclusion?: string | null;
	icon?: IconType;
}

// Composite icons: accept the same props as a react-icon so callers can size them uniformly.
const DoubleEyeIcon: IconType = (props) => (
	<div className="flex gap-0.5">
		<ImEye className="scale-80" {...props} />
		<ImEye className="scale-80" {...props} />
	</div>
);

const InvertedStarIcon: IconType = ({ className, ...props }) => (
	<GiBarbedStar className={`rotate-180 ${className ?? ""}`} {...props} />
);

export const skills: Skill[] = [
	{
		name: "Additional Mana (1)",
		tree: "Magic",
		cost: 1,
		costExtra: 1,
		prereq: "Magus",
		exclusion: "Juggernaut (1)",
		icon: GiRollingEnergy,
	},
	{
		name: "Additional Spell (1)",
		tree: "Magic",
		cost: 1,
		costExtra: 0,
		prereq: "Magus",
		icon: GiBookmarklet,
	},
	{
		name: "Arcane Savant",
		tree: "Magic",
		cost: 2,
		prereq: "Magus",
		exclusion: "Swordmage",
		icon: GiSpellBook,
	},
	{
		name: "Bloodmage",
		tree: "Magic",
		cost: 3,
		prereq: "Arcane Savant",
		exclusion: "Spellweaver",
		icon: GiBleedingWound,
	},
	{
		name: "Spellweaver",
		tree: "Magic",
		cost: 3,
		prereq: "Arcane Savant",
		exclusion: "Bloodmage",
		icon: GiMagicSwirl,
	},
	{
		name: "Swordmage",
		tree: "Magic",
		cost: 2,
		prereq: "Magus",
		exclusion: "Arcane Savant",
		icon: GiZeusSword,
	},
	{
		name: "Arcane Guardian",
		tree: "Magic",
		cost: 3,
		prereq: "Swordmage",
		exclusion: "Battle Mage",
		icon: GiEyeShield,
	},
	{
		name: "Battle Mage",
		tree: "Magic",
		cost: 3,
		prereq: "Swordmage",
		exclusion: "Arcane Guardian",
		icon: GiCrystalWand,
	},
	{
		name: "Magus",
		tree: "Magic",
		cost: 4,
		icon: GiMagicPalm,
	},
	{
		name: "Additional Energy (1)",
		tree: "Combat",
		cost: 1,
		costExtra: 1,
		icon: GiPowerLightning,
	},
	{
		name: "Archer",
		tree: "Combat",
		cost: 3,
		icon: GiPocketBow,
	},
	{
		name: "Armoured",
		tree: "Combat",
		cost: 2,
		icon: GiArmorVest,
	},
	{
		name: "Bladehand",
		tree: "Combat",
		cost: 2,
		icon: GiCrossedSwords,
	},
	{
		name: "Bulwark",
		tree: "Combat",
		cost: 3,
		icon: GiCheckedShield,
	},
	{
		name: "Deathless",
		tree: "Combat",
		cost: 1,
		icon: GiChewedSkull,
	},
	{
		name: "Unstoppable",
		tree: "Combat",
		cost: 2,
		prereq: "Deathless",
		icon: GiFist,
	},
	{
		name: "Relentless",
		tree: "Combat",
		cost: 2,
		prereq: "Deathless",
		icon: GiArmBandage,
	},
	{
		name: "Get it Together",
		tree: "Combat",
		cost: 3,
		icon: GiArmBandage,
	},
	{
		name: "Hand-and-a-half",
		tree: "Combat",
		cost: 1,
		prereq: "Weaponmaster",
		icon: GiSwordBrandish,
	},
	{
		name: "Juggernaut (1)",
		tree: "Combat",
		cost: 2,
		costExtra: 2,
		exclusion: "Additional Mana (1)",
		icon: GiStrong,
	},
	{
		name: "Stay With Me",
		tree: "Combat",
		cost: 3,
		icon: GiHandBandage,
	},
	{
		name: "Weaponmaster",
		tree: "Combat",
		cost: 2,
		icon: GiPiercingSword,
	},
	{
		name: "Mender",
		tree: "Surgical",
		cost: 2,
		icon: GiBandageRoll,
	},
	{
		name: "Surgeon",
		tree: "Surgical",
		cost: 4,
		prereq: "Mender",
		icon: GiScalpel,
	},
	{
		name: "Artisan",
		tree: "Crafting",
		cost: 3,
		icon: SiCurseforge,
	},
	{
		name: "Apothecary",
		tree: "Crafting",
		cost: 3,
		icon: GiPestleMortar,
	},
	{
		name: "Mastercrafter",
		tree: "Crafting",
		cost: 3,
		prereq: "Artisan",
		icon: GiHammerDrop,
	},
	{
		name: "Extra Craft (1)",
		tree: "Crafting",
		cost: 1,
		costExtra: 0,
		prereq: "Artisan",
		icon: GiBookmarklet,
	},
	{
		name: "Extra Recipe (1)",
		tree: "Crafting",
		cost: 1,
		costExtra: 0,
		prereq: "Apothecary",
		icon: GiBookmarklet,
	},
	// Religious Skills
	// These skills have special rules which are handles in form-rules rather than here
	// Lumos
	{
		name: "Faithful (Lumos)",
		tree: "Religious",
		cost: 1,
		icon: DoubleEyeIcon,
	},
	{
		name: "Divine Invoker (Lumos) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Lumos)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Lumos) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Lumos) (1)",
		icon: GiBookmarklet,
	},
	// Arcadian
	{
		name: "Faithful (Arcadian)",
		tree: "Religious",
		cost: 1,
		icon: GiCrossedSwords,
	},
	{
		name: "Divine Invoker (Arcadian) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Arcadian)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Arcadian) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Arcadian) (1)",
		icon: GiBookmarklet,
	},
	// Cervitas
	{
		name: "Faithful (Cervitas)",
		tree: "Religious",
		cost: 1,
		icon: GiIonicColumn,
	},
	{
		name: "Divine Invoker (Cervitas) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Cervitas)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Cervitas) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Cervitas) (1)",
		icon: GiBookmarklet,
	},
	// Panoply
	{
		name: "Faithful (Panoply)",
		tree: "Religious",
		cost: 1,
		icon: GiSpartanHelmet,
	},
	{
		name: "Divine Invoker (Panoply) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Panoply)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Panoply) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Panoply) (1)",
		icon: GiBookmarklet,
	},
	// Stallia
	{
		name: "Faithful (Stallia)",
		tree: "Religious",
		cost: 1,
		icon: InvertedStarIcon,
	},
	{
		name: "Divine Invoker (Stallia) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Stallia)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Stallia) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Stallia) (1)",
		icon: GiBookmarklet,
	},
	// Anarch
	{
		name: "Faithful (Anarch)",
		tree: "Religious",
		cost: 1,
		icon: GiSmallFire,
	},
	{
		name: "Divine Invoker (Anarch) (1)",
		tree: "Religious",
		cost: 2,
		prereq: "Faithful (Anarch)",
		costExtra: 1,
		icon: GiFireBowl,
	},
	{
		name: "Additional Mastery (Anarch) (1)",
		tree: "Religious",
		cost: 1,
		costExtra: 0,
		prereq: "Divine Invoker (Anarch) (1)",
		icon: GiBookmarklet,
	},
	{
		name: "Priest",
		tree: "Religious",
		cost: 2,
		icon: FaPrayingHands,
	},
];
