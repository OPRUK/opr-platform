import type { RecipeDiet } from './at-home-recipe-filters';
import type { FeaturedRecipe } from './recipes';

const options = [
  {
    dishes: /sesame tofu noodles|^peanut noodles$|^miso mushroom noodles$|^chilled cucumber sesame noodles$/i,
    gramsPerServing: 100,
    ingredient: 'ready-to-eat cooked chicken, sliced',
    method: 'If the recipe uses tofu, leave it out and skip frying it. For hot noodles, heat the chicken according to the packet and toss it through just before serving. For chilled noodles, add the chicken cold with the dressing.',
  },
  {
    dishes: /pittas|flatbreads|slaw bowls|halloumi quinoa bowls|hummus.*wrap|vegetable fajita wraps|black bean quesadillas/i,
    gramsPerServing: 75,
    ingredient: 'ready-to-eat cooked chicken, shredded',
    method: 'Keep the original filling. Add the chicken when assembling the bowls, wraps or flatbreads. For quesadillas, heat the chicken according to the packet before adding it with the filling.',
  },
  {
    dishes: /cheddar frittata|tomato eggs|omelette|scrambled eggs|mushrooms and eggs on toast|jacket potatoes/i,
    gramsPerServing: 30,
    ingredient: 'smoked streaky bacon, chopped',
    method: 'Fry the bacon separately until cooked through and crisp, then drain on kitchen paper. Scatter it over the finished dish just before serving.',
  },
  {
    dishes: /butter bean stew|white bean gratin|mozzarella pasta bake|vegetable lasagne|smoky beans|sweet potatoes with smoky beans|pepper rice skillet/i,
    gramsPerServing: 40,
    ingredient: 'cooking chorizo, diced',
    method: 'Fry the chorizo separately until cooked through. Stir it into the stew, beans or rice just before serving, or tuck it into the filling before assembling a gratin, pasta bake or lasagne.',
  },
  {
    dishes: /soup|red lentil dal|butter beans with spinach/i,
    gramsPerServing: 75,
    ingredient: 'ready-to-eat cooked chicken, shredded',
    method: 'Make the recipe as written. Heat the chicken according to the packet, then stir it in just before ladling into bowls. For a blended soup, add the chicken after blending.',
  },
  {
    dishes: /chickpea couscous|lemon bulgur pilaf|buttered farro|feta couscous|feta orzo|chickpea and spinach curry|sweet potato coconut curry|lemon and pea pasta/i,
    gramsPerServing: 75,
    ingredient: 'ready-to-eat cooked chicken, sliced',
    method: 'Prepare the original dish. Heat the chicken according to the packet and fold it through just before serving.',
  },
  {
    dishes: /chickpea flour pancakes|sweetcorn fritters/i,
    gramsPerServing: 40,
    ingredient: 'ready-to-eat hot-smoked salmon, flaked',
    method: 'Cook the pancakes or fritters as written, then top with the flaked salmon just before serving.',
  },
];

export function getNonVegetarianOption(
  recipe: Pick<FeaturedRecipe, 'title' | 'serves'>,
  diet: RecipeDiet | null | undefined,
) {
  if (!diet) return undefined;
  const option = options.find(({ dishes }) => dishes.test(recipe.title));
  const servings = Number(recipe.serves);
  if (!option || !Number.isInteger(servings) || servings < 1) return undefined;

  return {
    ingredient: `${option.gramsPerServing * servings} g ${option.ingredient}`,
    method: option.method,
  };
}
