import fs from 'node:fs/promises';
import type { WeaponData, Weapon } from './types/Weapon';

type Dictionary<T> = { [key: string]: T }
interface AccumulatedWeights {
	weapons: number,
	passives: number,
	total: number,
}

const MAIN_PATH = './VampireSurvivorsFiles/';
const DATA_PATH = `${MAIN_PATH}Data/`;

const WEAPONS: Dictionary<WeaponData> = {};

async function loadData() {
	console.log('Loading data...');
	// for each folder in ../Data/, load weapons
	const folders = await fs.readdir(DATA_PATH);

	async function readJsonFile<T>(path: string): Promise<T> {
		try {
			const fileContent = await fs.readFile(path, "utf8");
			console.log(`Loaded file: ${path}`);
			return JSON.parse(fileContent) as T;
		} catch (error) {
			console.error(`Error reading or parsing JSON file ${path}:`, error);
			throw error;
		}
	}

	for (const folder of folders) {
		const stats = await fs.stat(`${DATA_PATH}${folder}`);
		if (!stats.isDirectory()) continue;

		const weapons = await readJsonFile<WeaponData>(`${DATA_PATH}${folder}/Weapon.json`);

		WEAPONS[folder] = weapons;
	}

	console.log('Data loaded.');
}

async function main() {
	await loadData();

	const accumulatedWeights: Dictionary<AccumulatedWeights> = {
		total: {
			weapons: 0,
			passives: 0,
			total: 0,
		}
	};

	const dlcs = Object.keys(WEAPONS);
	for (const dlc of dlcs) {
		accumulatedWeights[dlc] = {
			weapons: 0,
			passives: 0,
			total: 0,
		}
		const dlcWeapons = WEAPONS[dlc];
		const ids = Object.keys(dlcWeapons);
		for (const id of ids) {
			const weapon = dlcWeapons[id][0];
			if (id === 'VOID' || id === 'FB_WEAPONPU') continue;
			if (weapon.isSpecialOnly) continue;
			if (weapon.isEvolution) continue;
			if (weapon.rarity === 0) continue;

			const rarity = weapon.rarity ?? 0;
			const bucket = weapon.isPowerUp ? 'passives' : 'weapons';

			accumulatedWeights[dlc][bucket] += rarity;
			accumulatedWeights.total[bucket] += rarity;
			accumulatedWeights[dlc].total += rarity;
			accumulatedWeights.total.total += rarity;
		}
	}

	console.log('Accumulated Weights:');
	console.log(accumulatedWeights);
}

main().catch(console.error);
