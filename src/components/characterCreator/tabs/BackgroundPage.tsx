import Accordion from "../../common/Accordion/Accordion";
import { Warning } from "../../common/Warning";
import useFormContext from "../../../hooks/use-form-context";
import { SectionDivider } from "../../creator/SectionDivider/SectionDivider";
import { AccordionSection } from "../../common/Accordion/AccordionSection";
import { useMemo } from "react";
import { getCulturalTags, getRealmData } from "@/utils/data-helper";
import { Chip } from "@/components/common/Chip/Chip";

import { archetypes } from "@/data/tables/archetypes";
import { graces } from "@/data/tables/graces";
import { Input, TEXT_AREA_LIMIT, TextArea } from "@/components/common/Input/Input";
import { ContentPane } from "@/components/creator/ContentPane/ContentPane";
import { bandWarning } from "@/utils/validity-helper";

export function BackgroundPage() {
	const { form, toggleItem, setField, bands } = useFormContext();
	const {
		realm,
		archetype,
		culturalTag,
		grace,
		heroName,
		warband,
		sect,
		icGoals,
		oocGoals,
		backstory,
		invDetails,
		gamesPlayed,
	} = form;
	const fullRealm = realm ? getRealmData(realm) : undefined;

	const bandWarningText = bandWarning({ warband, realm, bands });
	const realmCulturalTags = getCulturalTags(realm);

	const renderedArchetype = useMemo(() => {
		if (realm) {
			const newRender = archetypes
				.filter((a) => a.realm === realm)
				.map((a) => {
					const selected = archetype === a.name;
					return (
						<Chip
							onClick={() => toggleItem("archetype", a.name)}
							selected={selected}
							inactive={!selected && !!archetype}
							key={a.name}
						>
							{a.name}
						</Chip>
					);
				});
			newRender.unshift(
				<Chip
					selected={!archetype}
					onClick={() => {
						setField("archetype", undefined);
					}}
					key={"No Archetype"}
				>
					{"No Archetype"}
				</Chip>,
			);
			return <>{newRender}</>;
		} else {
			return <p style={{ opacity: 0.5, fontStyle: "italic" }}>Select a realm first</p>;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [realm, archetype]);

	const renderedGrace = useMemo(() => {
		let newRender = null;
		newRender = graces.map((g) => {
			const selected = grace === g.name;
			return (
				<Chip
					onClick={() => toggleItem("grace", g.name)}
					selected={selected}
					inactive={!selected && !!grace}
					key={g.name}
				>
					{g.name}
				</Chip>
			);
		});
		newRender.unshift(
			<Chip
				selected={!grace}
				onClick={() => {
					toggleItem("grace", undefined);
				}}
				key={"No Grace"}
			>
				{"No Grace"}
			</Chip>,
		);
		return <>{newRender}</>;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [realm, grace]);

	const tabs = [
		{
			label: "Identity",
			content: (
				<div className="flex flex-col gap-3 w-full my-4">
					<Input
						placeholder="Enter your name"
						type="text"
						label="Name"
						id="name"
						value={heroName}
						onChange={(e) => setField("heroName", e.target.value)}
					/>

					{realmCulturalTags.length > 0 && (
						<div className="flex flex-col items-center">
							{!culturalTag && (
								<div className="flex">
									<Warning>Please select a cultural identity.</Warning>
								</div>
							)}
							<AccordionSection title="Cultural Identity">
								{realmCulturalTags.map((tag) => (
									<Chip
										onClick={() => setField("culturalTag", tag.name)}
										selected={culturalTag === tag.name}
										key={tag.name}
									>
										{tag.name}
									</Chip>
								))}
							</AccordionSection>
						</div>
					)}

					<AccordionSection
						title="Archetype"
						link={fullRealm?.archetypeLink}
						warning={
							archetype &&
							!archetypes
								.filter((a) => a.realm === realm)
								.find((a) => a.name === archetype)
								? `Your archetype '${archetype}' is no longer available, please select 'No Archetype' then a new one if you wish.`
								: ""
						}
					>
						{renderedArchetype}
					</AccordionSection>

					<AccordionSection title="Grace" link="Graces">
						{renderedGrace}
					</AccordionSection>
				</div>
			),
		},
		{
			label: "Player Groups",
			link: "Player_Groups",
			content: (
				<div className="flex flex-col gap-2 w-full my-4">
					{!gamesPlayed || gamesPlayed === 0 ? (
						<p className="text-sm text-muted-foreground">
							To join a Band or Sect, your Hero must have the relevant ceremony cast
							on them at a Summit. Options will become available after your first
							game.
						</p>
					) : (
						<>
							<p className="text-sm text-muted-foreground">
								Only select a Band or Sect if your Hero has had the relevant
								ceremony performed on them at a Summit. If your Band is not listed,
								get in touch with your Band leader.
							</p>

							<div className="flex flex-col">
								{bandWarningText && <Warning>{bandWarningText}</Warning>}
								<p>Band</p>
								<p className="text-sm text-muted-foreground"></p>
								<select
									className="border-input bg-background-raised/60 focus:ring-ring/50 h-8 w-full cursor-pointer rounded-md border px-2 py-0.5 text-md shadow-xs transition-[color,box-shadow] outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
									value={warband ?? ""}
									onChange={(e) =>
										setField(
											"warband",
											e.target.value === "[None]"
												? undefined
												: e.target.value,
										)
									}
								>
									<option value="" disabled hidden>
										Select your band (if any)
									</option>
									<option value="[None]">[None]</option>
									{bands
										.filter((band) => band.realm === realm)
										.map((band) => (
											<option value={band.name} key={band.name}>
												{band.name}
											</option>
										))}
								</select>
							</div>

							<Input
								placeholder="Name of your Sect (if any)"
								type="text"
								label="Sect"
								value={sect}
								onChange={(e) => setField("sect", e.target.value)}
							/>
						</>
					)}
				</div>
			),
		},
		{
			label: "Backstory",
			content: (
				<div className="flex flex-col gap-2 w-full my-4">
					<TextArea
						value={backstory}
						onChange={(e) => setField("backstory", e.target.value)}
						label="Character Backstory"
						placeholder={`${TEXT_AREA_LIMIT} character limit`}
						style={{ minHeight: "3em" }}
					/>
					<TextArea
						value={invDetails}
						onChange={(e) => setField("invDetails", e.target.value)}
						label="Investment Description"
						placeholder={`${TEXT_AREA_LIMIT} character limit`}
						style={{ minHeight: "3em" }}
					/>
				</div>
			),
		},
		{
			label: "Objectives",
			content: (
				<div className="flex flex-col gap-2 w-full my-4">
					<TextArea
						value={icGoals}
						onChange={(e) => setField("icGoals", e.target.value)}
						label="In Character Goals"
						placeholder={`${TEXT_AREA_LIMIT} character limit`}
						style={{ minHeight: "3em" }}
					/>
					<TextArea
						value={oocGoals}
						onChange={(e) => setField("oocGoals", e.target.value)}
						label="Out of Character Goals"
						placeholder={`${TEXT_AREA_LIMIT} character limit`}
						style={{ minHeight: "3em" }}
					/>
				</div>
			),
		},
	];

	return (
		<ContentPane className="flex-1" layout="narrow">
			<SectionDivider>Tell us about your Hero</SectionDivider>
			<Accordion items={tabs}></Accordion>
		</ContentPane>
	);
}
