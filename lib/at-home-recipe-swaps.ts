import data from './at-home-recipe-swaps.json';

type RecipeSwaps = {vegetarian?: string; vegan?: string};

export const recipeSwaps: Partial<Record<string, RecipeSwaps>> = data;
