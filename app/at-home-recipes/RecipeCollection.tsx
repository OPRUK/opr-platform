'use client';

import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type {AtHomeRecipe, AtHomeCourse} from '../../lib/at-home-recipes';
import type {RecipeFilterLabels} from '../../lib/at-home-recipe-filters';

type CardRecipe = Pick<AtHomeRecipe, 'slug' | 'title' | 'ingredients' | 'image' | 'story' | 'serves' | 'prepTime' | 'cookTime' | 'atHomeCategory'>
  & {courses: AtHomeCourse[]; labels: RecipeFilterLabels};

const recipesPerBatch = 48;
const initialFilters = {category: '', course: '', search: '', diet: '', ingredient: '', cuisine: ''};
const cookingPlans = [['', 'All recipes'], ['15 minute', '15 minute'], ['Family', 'Family'], ['Date night', 'Date night']];
const courses = [['', 'All courses'], ['Starter', 'Starter'], ['Main', 'Main'], ['Dessert', 'Dessert']];
const diets = ['', 'Vegetarian', 'Vegan'];
const noCuisine = 'No specific cuisine';

export default function RecipeCollection({recipes}: {recipes: CardRecipe[]}) {
  const [filters, setFilters] = useState(initialFilters);
  const [visibleCount, setVisibleCount] = useState(recipesPerBatch);
  const search = filters.search.trim().toLowerCase();
  const ingredientOptions = [...new Set(recipes.flatMap(recipe => recipe.labels.mainIngredients))].sort();
  const cuisineOptions = [...new Set(recipes.map(recipe => recipe.labels.cuisine).filter(label => label !== null))].sort();

  const shown = recipes.filter(recipe =>
    (!filters.category || recipe.atHomeCategory === filters.category) &&
    (!filters.course || recipe.courses.some(course => course === filters.course)) &&
    (!filters.diet || recipe.labels.diet === filters.diet ||
      (filters.diet === 'Vegetarian' && recipe.labels.diet === 'Vegan')) &&
    (!filters.ingredient || recipe.labels.mainIngredients.includes(filters.ingredient)) &&
    (!filters.cuisine || (recipe.labels.cuisine ?? noCuisine) === filters.cuisine) &&
    (!search || (recipe.title + ' ' + recipe.ingredients.join(' ')).toLowerCase().includes(search))
  );

  function updateFilter(name: keyof typeof initialFilters, value: string) {
    setFilters(current => ({...current, [name]: value}));
    setVisibleCount(recipesPerBatch);
  }

  function clearFilters() {
    setFilters(initialFilters);
    setVisibleCount(recipesPerBatch);
  }

  return <>
    <div className="at-home-tools">
      <div>
        <p className="at-home-filter-label">Choose a course</p>
        <div role="group" aria-label="Recipe course">
          {courses.map(([value, label]) => <button type="button" key={label} aria-pressed={filters.course === value} onClick={() => updateFilter('course', value)}>{label}</button>)}
        </div>
        <p className="at-home-filter-label">Choose your cooking plan</p>
        <div role="group" aria-label="Recipe category">
          {cookingPlans.map(([value, label]) => <button type="button" key={label} aria-pressed={filters.category === value} onClick={() => updateFilter('category', value)}>{label}</button>)}
        </div>
      </div>
      <label>Find a recipe
        <input type="search" value={filters.search} onChange={event => updateFilter('search', event.target.value)} placeholder="Search dishes or ingredients"/>
      </label>
    </div>
    <div className="at-home-facets">
      <label>Diet
        <select value={filters.diet} onChange={event => updateFilter('diet', event.target.value)}>
          {diets.map(diet => <option key={diet} value={diet}>{diet || 'Any diet'}</option>)}
        </select>
      </label>
      <label>Main ingredient
        <select value={filters.ingredient} onChange={event => updateFilter('ingredient', event.target.value)}>
          <option value="">Any main ingredient</option>
          {ingredientOptions.map(ingredient => <option key={ingredient}>{ingredient}</option>)}
        </select>
      </label>
      <label>Cuisine
        <select value={filters.cuisine} onChange={event => updateFilter('cuisine', event.target.value)}>
          <option value="">Any cuisine</option>
          {cuisineOptions.map(cuisine => <option key={cuisine}>{cuisine}</option>)}
          <option>{noCuisine}</option>
        </select>
      </label>
      {Object.values(filters).some(Boolean) && <button type="button" className="at-home-reset" onClick={clearFilters}>Clear all filters</button>}
    </div>
    {filters.diet && <p className="at-home-diet-note">Check the recipe for notes on which packaged ingredients to choose.</p>}
    <p role="status">{shown.length} {shown.length === 1 ? 'recipe' : 'recipes'} to cook at home</p>
    <div className="at-home-grid">
      {shown.slice(0, visibleCount).map(recipe => <article key={recipe.slug}>
        <Link href={'/family-cookbook/' + recipe.slug}>
          <Image src={recipe.image} alt={recipe.title + ' serving suggestion'} width={768} height={512} sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw"/>
          <div>
            <p className="at-home-kicker">{recipe.courses.join(' / ')} · {recipe.atHomeCategory}</p>
            <h2>{recipe.title}</h2>
            <p>{recipe.story}</p>
            <p>Serves {recipe.serves} · {recipe.prepTime?.replace('PT', '').replace('M', '')} min prep · {recipe.cookTime?.replace('PT', '').replace('M', '')} min cook</p>
          </div>
        </Link>
      </article>)}
    </div>
    {visibleCount < shown.length && <button type="button" className="at-home-reset" onClick={() => setVisibleCount(count => count + recipesPerBatch)}>Show more recipes</button>}
    {!shown.length && <p>No recipes match these choices. Try changing one of your filters.</p>}
  </>;
}
