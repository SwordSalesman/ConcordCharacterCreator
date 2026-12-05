export interface CulturalTag {
	name: string;
	realm: string;
}

// Realms listed here require their heroes to pick one cultural tag.
export const culturalTags: CulturalTag[] = [
	{ name: "Commoner", realm: "Kingdom of Bordevar" },
	{ name: "Common Knight", realm: "Kingdom of Bordevar" },
	{ name: "Noble", realm: "Kingdom of Bordevar" },
	{ name: "Noble Knight", realm: "Kingdom of Bordevar" },
];
