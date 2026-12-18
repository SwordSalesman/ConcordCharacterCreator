import { Realm } from "./realms";

export interface Region {
	name: string;
	realm: Realm | undefined;
	link?: string;
	territories: { name: string; coastal: boolean }[];
}

export const regions: Region[] = [
	{
		name: "The Tribelands",
		realm: "Andash",
		link: "The_Tribelands",
		territories: [
			{ name: "True Wilds", coastal: false },
			{ name: "Tanebar South", coastal: false },
			{ name: "The Crescent", coastal: false },
			{ name: "La Calidez Woods", coastal: false },
		],
	},
	{
		name: "Mukarrem",
		realm: "Andash",
		link: "Mukarrem",
		territories: [
			{ name: "The Priado Expanse", coastal: true },
			{ name: "The Salt Road", coastal: true },
			{ name: "Mitricasa Rise", coastal: false },
		],
	},
	{
		name: "Lerona Mere",
		realm: "Lerona Mere",
		link: "Lerona_Mere_(The_Region)",
		territories: [
			{ name: "Legend City", coastal: true },
			{ name: "Est Speranza", coastal: true },
			{ name: "Madre Campo", coastal: false },
			{ name: "The Riverlands", coastal: true },
		],
	},
	{
		name: "Mancante Terra",
		realm: "Lerona Mere",
		territories: [
			{ name: "Boisombre", coastal: false },
			{ name: "Marepato", coastal: true },
			{ name: "Plateau of the Gods", coastal: false },
			{ name: "La Dove Dormani", coastal: true },
		],
	},
	{
		name: "Resinderholz",
		realm: "Greenweald Baronies",
		link: "Resinderholz",
		territories: [
			{ name: "Ravensreach Wilds", coastal: false },
			{ name: "The Hunters Wood", coastal: false },
			{ name: "The Sableheart", coastal: false },
		],
	},
	{
		name: "Weiland",
		realm: "Kingdom of Bordevar",
		link: "Weiland",
		territories: [
			{ name: "Starscar", coastal: false },
			{ name: "Heartsgrave", coastal: false },
			{ name: "Everguarde", coastal: false },
		],
	},
	{
		name: "Bolsterlee",
		realm: "Iron Valley",
		link: "Bolsterlee",
		territories: [
			{ name: "Highward", coastal: false },
			{ name: "Bayward North", coastal: true },
			{ name: "Bayward South", coastal: true },
			{ name: "The Bailite Woods", coastal: false },
		],
	},
	{
		name: "Windholme",
		realm: "Iron Valley",
		link: "Windholme",
		territories: [
			{ name: "Windholme East", coastal: false },
			{ name: "Windholme West", coastal: false },
		],
	},
	{
		name: "King's Pass",
		realm: "Iron Valley",
		territories: [{ name: "King's Pass", coastal: false }],
	},
];
