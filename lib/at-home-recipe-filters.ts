import data from './at-home-recipe-filters.json';

export type RecipeDiet = 'Vegan' | 'Vegetarian';
export type RecipeFilterLabels = {
  diet: RecipeDiet | null;
  mainIngredients: string[];
  cuisine: string | null;
  dietNote?: string;
};

export const recipeFilterLabels = data as Record<string, RecipeFilterLabels>;

export const veganRecipeSwaps: Partial<Record<string, string>> = {
  'at-home-lemon-and-pea-pasta': 'Replace the hard cheese with 30 g vegan Italian-style hard cheese and use egg-free pasta labelled vegan.',
  'at-home-pesto-gnocchi': 'Use vegan gnocchi and basil pesto, and replace the hard cheese with 20 g vegan Italian-style hard cheese.',
  'at-home-chickpea-and-cucumber-pittas': 'Use 2 tbsp unsweetened plain soya yoghurt and pitta breads labelled vegan.',
  'at-home-spicy-butter-bean-pittas': 'Finish with 2 tbsp unsweetened plain soya yoghurt and use pittas and harissa labelled vegan.',
  'at-home-chicken-and-cabbage-ginger-noodles': 'Use 400 g firm tofu in place of the chicken and 300 g egg-free wheat noodles labelled vegan. Pat the tofu dry, cut it into bite-sized cubes and fry until golden before adding it back with the cabbage and noodles.',
  'at-home-honey-and-soy-glazed-tofu': 'Use 1 tbsp maple syrup in place of the honey. Add it to the glaze at the same step.',
  'at-home-tomato-red-pepper-and-cannellini-soup': 'Finish with 2 tbsp unsweetened plain soya yoghurt and use vegetable stock labelled vegan.',
};
