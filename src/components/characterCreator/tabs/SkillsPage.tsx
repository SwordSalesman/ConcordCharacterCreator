import Accordion from "../../common/Accordion/Accordion";
import useFormContext from "../../../hooks/use-form-context";
import { xpWarning } from "../../../utils/validity-helper";
import { Warning } from "../../common/Warning";
import { Chip, ChipSkillWrapper } from "@/components/common/Chip/Chip";
import { Skill } from "@/data/tables/skills";
import { useMemo } from "react";
import { ContentPane } from "@/components/creator/ContentPane/ContentPane";
import { SectionDivider, SectionWrapper } from "../../creator/SectionDivider/SectionDivider";
import type { RuleChoice } from "@/utils/form-rules";
import { cn } from "@/lib/utils";
import { parseRankedName } from "@/utils/data-helper";
import { CHIP_ICON_SIZE } from "@/styles/Global";

function SkillItem({
	skill,
	selected,
	valid,
	reason,
	shadow,
	onClick,
}: {
	skill: Skill;
	selected?: boolean;
	valid?: boolean;
	reason?: string;
	shadow?: boolean;
	onClick?: () => void;
}) {
	const showSkillIcon = true;
	return (
		<Chip
			selected={selected}
			shadow={shadow}
			inactive={!valid}
			inactiveReason={reason}
			skillstyle={true}
			onClick={onClick}
		>
			<ChipSkillWrapper>{skill.cost}</ChipSkillWrapper>
			{skill.icon && showSkillIcon ? <skill.icon size={CHIP_ICON_SIZE} /> : null}
			<div>{skill.name}</div>
		</Chip>
	);
}

type SkillChoice = RuleChoice<Skill>;

interface SkillNode {
	choice: SkillChoice;
	// Skills that branch off this one (drawn indented with an elbow).
	children: SkillNode[];
	// The next rank of this same skill, e.g. "Additional Spell (3)" under "(2)" (drawn straight beneath, no indent).
	nextTier?: SkillNode;
}

const byName = (a: SkillNode, b: SkillNode) => (a.choice.value.name > b.choice.value.name ? 1 : -1);

function isNextTier(parent: Skill, child: Skill): boolean {
	const p = parseRankedName(parent.name);
	const c = parseRankedName(child.name);
	return p.rank !== undefined && c.name === p.name && c.rank === p.rank + 1;
}

// Builds a forest from each skill's single `prereq`. A skill whose prereq isn't in the same list becomes a root.
function buildSkillForest(choices: SkillChoice[]): SkillNode[] {
	const nodes = new Map(
		choices.map((choice) => [choice.value.name, { choice, children: [] } as SkillNode]),
	);
	const roots: SkillNode[] = [];
	nodes.forEach((node) => {
		const parent = node.choice.value.prereq ? nodes.get(node.choice.value.prereq) : undefined;
		if (!parent) roots.push(node);
		else if (isNextTier(parent.choice.value, node.choice.value)) parent.nextTier = node;
		else parent.children.push(node);
	});
	nodes.forEach((node) => node.children.sort(byName));
	return roots.sort(byName);
}

// Keep in sync with the before:/after: colours in branchClasses (Tailwind needs them written out literally).
const lineColour = "border-muted-foreground/50";
// Left margin that lines a vertical line up under the chip's cost circle.
const trunkOffset = "ml-4.5 sm:ml-3.5";

// Elbow connector (└) from the parent's line into this chip, plus a continuing line (│) below it.
// The elbow height lands on the chip's vertical centre, which differs because Chip has more padding below `sm`.
const branchClasses = cn(
	"relative pl-4",
	"before:absolute before:left-0 before:-top-1 before:h-5 sm:before:h-4.5 before:w-3",
	"before:border-l before:border-b before:rounded-bl-md before:border-muted-foreground/50",
	"after:absolute after:left-0 after:-top-1 after:bottom-0 after:border-l after:border-muted-foreground/50",
);

function SkillTreeNode({ node, onClick }: { node: SkillNode; onClick: (skill: Skill) => void }) {
	const { choice, children, nextTier } = node;
	return (
		<div className="flex flex-col items-start">
			<SkillItem
				skill={choice.value}
				selected={choice.selected}
				valid={choice.selected ? choice.canRemove : choice.canSelect}
				reason={choice.selected ? choice.removeReason : choice.selectReason}
				onClick={() => onClick(choice.value)}
			/>
			{children.length > 0 && (
				<ul className={cn("flex flex-col gap-1 pt-1", trunkOffset)}>
					{children.map((child) => (
						// The trunk stops at the last branch, unless it carries on down to this skill's next tier.
						<li
							key={child.choice.value.name}
							className={cn(branchClasses, !nextTier && "last:after:hidden")}
						>
							<SkillTreeNode node={child} onClick={onClick} />
						</li>
					))}
				</ul>
			)}
			{nextTier && (
				<>
					<div aria-hidden className={cn("h-1 border-l", lineColour, trunkOffset)} />
					<SkillTreeNode node={nextTier} onClick={onClick} />
				</>
			)}
		</div>
	);
}

const tabs = [
	{
		label: "Combat",
		link: "Combat_Skills",
	},
	{
		label: "Magic",
		link: "Magic_Skills",
	},
	{
		label: "Crafting",
		link: "Crafting_Skills",
	},
	{
		label: "Religious",
		link: "Religious_Skills",
	},
	{
		label: "Surgical",
		link: "Surgical_Skills",
	},
];

export default function SkillsPage() {
	const { toggleItem, remaining, maximum, choices, form } = useFormContext();
	const selectedSkills = useMemo(
		() =>
			choices.skills
				.filter((choice) => choice.selected)
				.sort((a, b) => a.value.name.localeCompare(b.value.name)),
		[choices.skills],
	);

	// toggles the selection of the skill, then checks validity for all skills
	const handleClickSkill = (skill: Skill) => {
		toggleItem("skills", skill.name);
	};

	// tabs of the Accordion (on the right)
	const renderedTabs = tabs.map((tab) => {
		const forest = buildSkillForest(
			choices.skills.filter((skill) => skill.value.tree === tab.label),
		);
		// Standalone skills stay as a compact wrapping row; only skills that others branch off get drawn as trees.
		// Rank chains (e.g. Additional Energy (1) -> (2)) stay in the row as a column, so buying a rank doesn't move them.
		const standalone = forest.filter((node) => node.children.length === 0);
		const trees = forest.filter((node) => node.children.length > 0);

		const renderedSkills = (
			<div className="flex flex-col gap-2 p-1">
				{standalone.length > 0 && (
					<div className="flex flex-wrap items-start gap-1">
						{standalone.map((node) => (
							<SkillTreeNode
								key={node.choice.value.name}
								node={node}
								onClick={handleClickSkill}
							/>
						))}
					</div>
				)}
				{trees.length > 0 && (
					<div className="flex flex-wrap items-start gap-2 gap-y-3">
						{trees.map((node) => (
							<SkillTreeNode
								key={node.choice.value.name}
								node={node}
								onClick={handleClickSkill}
							/>
						))}
					</div>
				)}
			</div>
		);

		return { label: tab.label, content: renderedSkills, link: tab.link };
	});

	// Chips to render in the left section
	const renderedSkills = (
		<div className="flex flex-wrap gap-1 p-1 justify-center">
			{selectedSkills.map((choice) => {
				const skill = choice.value;
				return (
					<div key={skill.name + skill.cost}>
						<SkillItem
							skill={skill}
							selected
							valid={choice.canRemove}
							reason={choice.removeReason}
							onClick={() => handleClickSkill(skill)}
							shadow
						/>
					</div>
				);
			})}
		</div>
	);

	const warning = xpWarning(remaining.xp);

	return (
		<div className="flex gap-2 flex-col sm:flex-row w-full">
			<ContentPane className="flex-4">
				<SectionDivider>
					Selected Skills
					<span
						className={`duration-150 ${remaining.xp === 0 ? "opacity-50" : remaining.xp < 0 ? "text-destructive" : ""}`}
					>
						{` (${maximum.xp - remaining.xp}/${maximum.xp} Experience)`}
					</span>
				</SectionDivider>
				{warning && <Warning>{warning}</Warning>}
				{selectedSkills.length > 0 ? (
					<SectionWrapper>{renderedSkills}</SectionWrapper>
				) : (
					<div className="opacity-60 italic px-6">
						Select your skills from the options{" "}
						<span className="hidden sm:inline">on the right</span>
						<span className="inline sm:hidden">below</span>
					</div>
				)}
			</ContentPane>
			<ContentPane className="flex-5">
				<Accordion items={renderedTabs} />
			</ContentPane>
		</div>
	);
}
