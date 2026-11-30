import data from './at-home-recipe-filters.json';

export type RecipeDiet = 'Vegan' | 'Vegetarian';
export type RecipeFilterLabels = {
  diet: RecipeDiet | null;
  mainIngredients: string[];
  cuisine: string | null;
  dietNote?: string;
};

export const recipeFilterLabels = data as Record<string, RecipeFilterLabels>;
