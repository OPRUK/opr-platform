// The OPR Film Collection. Web-ready video files live in the public OPR
// Blob store so each deployment does not bundle another copy. Some poster
// images remain in the public Supabase Storage bucket. Both /films (desktop)
// and /app/films (mobile) read from this one list.
import { filmPosters } from "./film-posters.ts";
import { filmEnrichment } from "./film-enrichment.ts";
import { filmVideoRevisions } from "./film-video-revisions.ts";

const storageBase = "https://gtvgjymbmtaplvxdrnln.supabase.co/storage/v1/object/public/films";

export type Film = {
  title: string;
  video: string;
  poster?: string;
  captions?: string;
  transcript?: string;
  description?: string;
  recipeSlug?: string;
  recipeLink?: { href: string; title: string };
  uploadDate?: string;
  uploadDateSource?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  posterWidth?: number;
  posterHeight?: number;
};

const VIDEO_ORIGIN = "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com";

function videoUrl(path: string) {
  return `${VIDEO_ORIGIN}${path}`;
}

export function filmSlug(film: Pick<Film, "title">): string {
  return film.title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getFilmBySlug(slug: string): Film | null {
  return films.find((candidate) => filmSlug(candidate) === slug) ?? null;
}

export function getFilmsForRecipe(recipeSlug: string): Film[] {
  return films.filter((candidate) => candidate.recipeSlug === recipeSlug);
}

export function getRelatedFilms(currentFilm: Film, limit = 3): Film[] {
  if (limit <= 0 || films.length <= 1) return [];

  const currentSlug = filmSlug(currentFilm);
  const currentIndex = films.findIndex((candidate) => filmSlug(candidate) === currentSlug);
  if (currentIndex === -1) return [];

  const selected: Film[] = [];
  const selectedSlugs = new Set([currentSlug]);
  const addFilm = (candidate: Film) => {
    const candidateSlug = filmSlug(candidate);
    if (selectedSlugs.has(candidateSlug) || selected.length >= limit) return;
    selectedSlugs.add(candidateSlug);
    selected.push(candidate);
  };

  if (currentFilm.recipeSlug) {
    for (const candidate of films) {
      if (candidate.recipeSlug === currentFilm.recipeSlug) addFilm(candidate);
    }
  }

  for (let distance = 1; distance < films.length && selected.length < limit; distance += 1) {
    addFilm(films[(currentIndex + distance) % films.length]);
    addFilm(films[(currentIndex - distance + films.length) % films.length]);
  }

  return selected;
}

export const filmsLastUpdated = "2026-11-18";

export function filmUploadDate(film: Pick<Film, "uploadDate">): string {
  if (!film.uploadDate) throw new Error("A documented film publication date is required.");
  return /^\d{4}-\d{2}-\d{2}$/.test(film.uploadDate)
    ? `${film.uploadDate}T12:00:00+00:00`
    : film.uploadDate;
}

export function filmDescription(film: Pick<Film, "title" | "description">): string {
  return film.description ?? `Watch ${film.title}, a short OPR film about food, family and recipes worth passing on.`;
}

export function filmDuration(film: Pick<Film, "durationSeconds">): string | undefined {
  return film.durationSeconds && film.durationSeconds > 0 ? `PT${film.durationSeconds}S` : undefined;
}

function film(
  title: string,
  file: string,
  {
    hasPoster = true,
    videoFile = `opr-${file}`,
    transcript,
    recipeSlug,
  }: {
    hasPoster?: boolean;
    videoFile?: string;
    transcript: string;
    recipeSlug?: string;
  },
): Film {
  return {
    title,
    video: videoUrl(`/videos/${videoFile}.mp4`),
    poster: hasPoster ? `${storageBase}/posters/${file}.jpg` : undefined,
    transcript,
    recipeSlug,
  };
}

const filmsUnordered: Film[] = [
{
  "title": "Dave & Rubble | The Long Way Round",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/opr-films-20261203/dave-and-rubble-the-long-way-round-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-the-long-way-round.jpg",
  "captions": "/captions/dave-and-rubble-the-long-way-round.vtt",
  "description": "Pauline shared a cake recipe with Lesley, who passed it to OPR. Dave and Rubble celebrate a recipe making its way between friends.",
  "transcript": "Dave: Pauline shared it with Lesley.\nDave: Lesley shared it with us.\nRubble: Cake has an excellent social life.",
  "recipeSlug": "lesleys-italian-cherry-pound-cake",
  "uploadDate": "2026-12-03T18:00:00Z",
  "durationSeconds": 13.0,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Phone Call",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/opr-films-20261203/dave-and-rubble-the-phone-call-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-the-phone-call.jpg",
  "captions": "/captions/dave-and-rubble-the-phone-call.vtt",
  "description": "Dave photographs Robin’s mum’s gingerbread. Rubble thinks cake deserves a conversation. Watch the film, then bake the family recipe.",
  "transcript": "Rubble: Who’s that for?\nDave: Robin. Made his mum’s gingerbread.\nRubble: Ring him. Cake deserves a conversation.",
  "recipeSlug": "robin-vaughans-gingerbread",
  "uploadDate": "2026-12-03T18:00:00Z",
  "durationSeconds": 13.0,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Doorbell",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/opr-films-20261203/dave-and-rubble-the-doorbell-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-the-doorbell.jpg",
  "captions": "/captions/dave-and-rubble-the-doorbell.vtt",
  "description": "The doorbell rings just as Dave serves Sam and Nadine’s shepherd’s pie. Rubble suspects dinner was the invitation.",
  "transcript": "Dave: Perfect timing.\nRubble: Did you invite them?\nDave: Mentioned shepherd’s pie.\nRubble: That’ll do it.",
  "recipeSlug": "sams-shepherds-pie",
  "uploadDate": "2026-12-03T18:00:00Z",
  "durationSeconds": 13.041666666666666,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | Christmas Dinner for Two",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261130/dave-and-rubble-christmas-dinner-for-two-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-christmas-dinner-for-two.jpg",
  "captions": "/captions/dave-and-rubble-christmas-dinner-for-two.vtt",
  "description": "Dave sets the Christmas table for two. Rubble is already thinking about seconds.",
  "transcript": "Dave: Just you and me this year.\nRubble: Good.\nDave: Fewer people to cook for.\nRubble: Fewer people to ask about seconds.",
  "uploadDate": "2026-11-30T10:41:24Z",
  "durationSeconds": 13,
  "width": 1080,
  "height": 1920,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Pudding Basin",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261130/dave-and-rubble-the-pudding-basin-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-the-pudding-basin.jpg",
  "captions": "/captions/dave-and-rubble-the-pudding-basin.vtt",
  "description": "Dave brings out the Christmas pudding. Rubble has his own thoughts on getting better with age.",
  "transcript": "Rubble: You made that in October.\nDave: It gets better with age.\nRubble: So do I.\nDave: You still bark at the toaster.",
  "uploadDate": "2026-11-30T10:41:24Z",
  "durationSeconds": 13,
  "width": 1080,
  "height": 1920,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Serving Spoon",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261130/dave-and-rubble-the-serving-spoon-final.mp4",
  "poster": "/images/films/watch-dave-and-rubble-the-serving-spoon.jpg",
  "captions": "/captions/dave-and-rubble-the-serving-spoon.vtt",
  "description": "Dave reaches for Gran’s oversized serving spoon. Rubble asks what she used to call seconds.",
  "transcript": "Rubble: That’s a big spoon.\nDave: Your gran called that a helping.\nRubble: What did she call seconds?\nDave: Finishing up.",
  "uploadDate": "2026-11-30T10:41:24Z",
  "durationSeconds": 13,
  "width": 1080,
  "height": 1920,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Christmas Carrot",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-christmas-carrot-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-christmas-carrot.jpg",
  "description": "Dave leaves out a carrot for Rudolph. Rubble has some advice for his reindeer agent.",
  "uploadDate": "2026-11-19T13:58:14.178Z",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Dishwasher",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-dishwasher-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-dishwasher.jpg",
  "description": "Dave asks Rubble to help clear up after Christmas lunch. Rubble reckons he already offered.",
  "uploadDate": "2026-11-19T13:58:15.634Z",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Emergency Chair",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-emergency-chair-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261119/dave-and-rubble-the-emergency-chair.jpg",
  "description": "Dave brings out an extra chair. Rubble takes the emergency a little more literally.",
  "uploadDate": "2026-11-19T13:58:17.125Z",
  "durationSeconds": 10.833333,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Missing Pig",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-the-missing-pig-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-the-missing-pig.jpg",
  "description": "Dave counts the pigs in blankets. Rubble has a theory about the missing one.",
  "transcript": "Dave: There were twelve pigs in blankets.\nRubble: One got up.\nDave: And walked into your mouth?\nRubble: Terrible sense of direction.\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-18T21:55:15.229019+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "captions": "/captions/dave-and-rubble-the-missing-pig.vtt"
},
{
  "title": "Dave & Rubble | The Seating Plan",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-the-seating-plan-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-the-seating-plan.jpg",
  "description": "Dave plans the Christmas seating. Rubble has a helpful suggestion for Uncle Brian.",
  "transcript": "Dave: Where should we put Uncle Brian?\nRubble: Near the door.\nDave: Why?\nRubble: He says he can’t stay long. Let’s support him.\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-18T19:00:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "captions": "/captions/dave-and-rubble-the-seating-plan.vtt"
},
{
  "title": "Dave & Rubble | Christmas Quality Control",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-quality-control-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261118/dave-and-rubble-quality-control.jpg",
  "description": "Dave has made mince pies for the neighbours. Rubble would like an independent opinion.",
  "transcript": "Dave: These are for the neighbours.\nRubble: Have you tested them?\nDave: Yes.\nRubble: Independently?\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-18T19:01:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "captions": "/captions/dave-and-rubble-christmas-quality-control.vtt"
},
{
  "title": "Dave & Rubble | The Christmas List",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-list-20261117/dave-and-rubble-the-christmas-list-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-list-20261117/dave-and-rubble-the-christmas-list.jpg",
  "description": "Dave writes the Christmas shopping list. Rubble makes sure nobody forgets his share.",
  "transcript": "Dave: “Turkey, potatoes, carrots. Anything else?”\nRubble: “A second turkey.”\nDave: “We’re only feeding six.”\nRubble: “You always forget me.”\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-17T13:00:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "captions": "/captions/dave-and-rubble-the-christmas-list.vtt"
},
{
  "title": "Dave & Rubble | The Practice Dinner",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261117/dave-and-rubble-the-practice-dinner-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261117/dave-and-rubble-the-practice-dinner.jpg",
  "description": "Dave practises Christmas lunch. Rubble volunteers for a very important role: eating it.",
  "transcript": "Dave: “We’re practising Christmas lunch.”\nRubble: “Excellent. I’ll practise eating it.”\nDave: “You’re supposed to tell me what’s missing.”\nRubble: “My plate.”\n\nDave suppresses a fond laugh as Rubble looks hopefully at the dinner.\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-17T10:45:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "captions": "/captions/dave-and-rubble-the-practice-dinner.vtt"
},
{
  "title": "Dave & Rubble | The Carol Singers",
  "captions": "/captions/dave-and-rubble-the-carol-singers.vtt",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261116/dave-and-rubble-the-carol-singers-final.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/christmas-films-20261116/dave-and-rubble-the-carol-singers.jpg",
  "description": "Christmas carol singers arrive. Dave asks Rubble to give them something. Rubble has a suggestion: singing lessons.",
  "transcript": "Dave: “Give them something, Rubble.”\nRubble: “I’ve got a suggestion.”\nDave: “Be nice.”\nRubble: “Singing lessons.”\n\nDave suppresses a laugh as Rubble settles into his bed.\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk.",
  "uploadDate": "2026-11-16T09:00:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "The Butter Chicken Verdict | Part 4: The Final Verdict",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-butter-chicken-verdict-part-4-the-final-verdict.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-butter-chicken-verdict-part-4-the-final-verdict-poster.jpg",
  "description": "Rubble has chosen his butter chicken champion. Dave has been given a different job. The final part of Dave, Sudesh and Rubble’s kitchen debate.",
  "transcript": "Dave: Come on then, who’s the butter chicken champion?\nRubble: Nanny Sudesh, obviously.\nDave: So what’s my job?\nSudesh: You can wash up.\nRubble: Finally, a clear winner.\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. Instagram and TikTok: @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk. 18+ for alcoholic recipes. Drink responsibly.",
  "captions": "/captions/the-butter-chicken-verdict-part-4-the-final-verdict.vtt",
  "uploadDate": "2026-11-13T16:20:00+00:00",
  "durationSeconds": 13,
  "width": 1080,
  "height": 1920,
  "posterWidth": 720,
  "posterHeight": 1280,
  "recipeSlug": "daves-butter-chicken"
},
{
  "title": "The Butter Chicken Verdict | Part 3: The Taste Test",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-butter-chicken-verdict-part-3-the-taste-test.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-butter-chicken-verdict-part-3-the-taste-test-poster.jpg",
  "description": "Dave asks Rubble whose butter chicken wins. Rubble wants another bowl before deciding in Part 3 of The Butter Chicken Verdict, with Sudesh and Dave.",
  "transcript": "Well, Rubble? Whose butter chicken wins? I need another bowl before I decide. Of mine? Obviously, Daddy’s still practising.",
  "captions": "/captions/the-butter-chicken-verdict-part-3-the-taste-test.vtt",
  "uploadDate": "2026-11-13T10:31:21+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280,
  "recipeSlug": "daves-butter-chicken"
},
{
  "title": "The Butter Chicken Verdict | Part 2 - The Competition",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-butter-chicken-verdict-part-2-the-competition.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-butter-chicken-verdict-part-2-the-competition-poster.jpg",
  "description": "Dave asks who makes the best butter chicken. Rubble backs Sudesh, and she agrees he has a point. Part 2 of The Butter Chicken Verdict.",
  "transcript": "Dave: So, who makes the best butter chicken?\nRubble: Sudesh is winning. You haven’t arrived with dinner.\nSudesh: He has a point, Dave.",
  "captions": "/captions/the-butter-chicken-verdict-part-2-the-competition.vtt",
  "uploadDate": "2026-11-11T14:04:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Sudesh & Rubble | Butter Chicken",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-sudesh-and-rubble-butter-chicken.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-sudesh-and-rubble-butter-chicken-poster.jpg",
  "description": "Sudesh is cooking butter chicken for Rubble. She says his daddy makes the best, but Rubble will be the judge of that.",
  "transcript": "Rubble: Finally, I have the master of butter chicken making me dinner tonight.\nSudesh: Rubble, your daddy makes the best butter chicken.\nRubble: I will be the judge of that.",
  "captions": "/captions/sudesh-and-rubble-butter-chicken.vtt",
  "uploadDate": "2026-11-10T12:37:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Missing Ingredient",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-dave-and-rubble-the-missing-ingredient.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-missing-ingredient-poster.jpg",
  "description": "Mum said the secret was patience. Rubble wants to know where to buy it, and worries that they are missing an ingredient.",
  "transcript": "Dave: Mum said the secret was patience.\nRubble: Can you buy that?\nDave: No.\nRubble: We’re missing an ingredient.",
  "captions": "/captions/dave-and-rubble-the-missing-ingredient.vtt",
  "uploadDate": "2026-11-09T15:25:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Overnight Marinade",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-dave-and-rubble-the-overnight-marinade.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-overnight-marinade-poster.jpg",
  "description": "Dave reads that the chicken needs to be left overnight. Rubble volunteers to keep it company.",
  "transcript": "Dave: It says leave the chicken overnight.\nRubble: On its own?\nDave: In the fridge.\nRubble: I could keep it company.",
  "captions": "/captions/dave-and-rubble-the-overnight-marinade.vtt",
  "uploadDate": "2026-11-09T10:00:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Washing-Up",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-dave-and-rubble-the-washing-up.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-washing-up-poster.jpg",
  "description": "Dave asks Rubble to help with the washing-up. Rubble considers the plates already done, although their methods differ.",
  "transcript": "Dave: Your turn to wash up.\nRubble: I did the plates.\nDave: You licked them.\nRubble: We have different methods.",
  "captions": "/captions/dave-and-rubble-the-washing-up.vtt",
  "uploadDate": "2026-11-09T10:00:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Recipe Card",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-dave-and-rubble-the-recipe-card.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-recipe-card-poster.jpg",
  "description": "Dave reads “a good handful” from Mum’s recipe card. Rubble hopes it means chicken, then offers his verdict on the parsley.",
  "transcript": "Dave: “Mum’s written ‘a good handful’.”\nRubble: “Of chicken?”\nDave: “Parsley.”\nRubble: “Even the best cooks make mistakes.”",
  "captions": "/captions/dave-and-rubble-the-recipe-card.vtt",
  "uploadDate": "2026-11-07T16:20:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | Missing Persons Appeal",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-dave-and-rubble-missing-persons-appeal.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-missing-persons-appeal-poster.jpg",
  "description": "Dave trusts Rubble with a family recipe secret. Rubble has a different explanation for telling everyone about the chicken.",
  "transcript": "Dave: “This recipe’s been a family secret for years.”\nRubble: “I can keep a secret.”\nDave: “You told everyone about the chicken.”\nRubble: “That was a missing persons appeal.”",
  "captions": "/captions/dave-and-rubble-missing-persons-appeal.vtt",
  "uploadDate": "2026-11-07T11:49:00+00:00",
  "durationSeconds": 13,
  "width": 720,
  "height": 1280,
  "posterWidth": 720,
  "posterHeight": 1280
},
{
  "title": "Dave & Rubble | The Finishing Touch",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-finishing-touch.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-finishing-touch-poster.jpg",
  "transcript": "That's what makes it look finished. I thought cooking it made it finished."
},{
  "title": "Dave & Rubble | The Carrot",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-carrot.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-carrot-poster.jpg",
  "transcript": "It's about quality, not quantity. That's good, because there isn't any quantity."
},{
  "title": "Dave & Rubble | The Simmer",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-simmer.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-simmer-poster.jpg",
  "transcript": "That is genuinely restaurant quality. Then why are we eating in the kitchen?"
},
{
  "title": "Dave & Rubble | The Leftovers",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-leftovers.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-leftovers-poster.jpg",
  "transcript": "Right washing up. You missed the bit where I licked the plate. You always say that."
},{
  "title": "Dave & Rubble | The Portion",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-portion.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-portion-poster.jpg",
  "transcript": "Just a modest little helping. Modest compared to what, a wheelbarrow? I have had a long day."
},{
  "title": "Dave & Rubble | The Garnish",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-garnish.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-garnish-poster.jpg",
  "transcript": "Now a little garnish. Is that the bit we pretend tastes nice? It makes it look finished."
},{
  "title": "Dave & Rubble | The Lemon",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-lemon.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-lemon-poster.jpg",
  "transcript": "A squeeze of lemon wakes everything up. Even you. I'm already awake."
},{
  "title": "Dave & Rubble | The First Bite",
  "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/optimized-2026-10-21/dave-and-rubble-the-first-bite.mp4",
  "poster": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/posters/opr-dave-and-rubble-the-first-bite-poster.jpg",
  "transcript": "That is genuinely very good. That is genuinely very good. Exactly."
},
  {
      "title": "Amy & Rubble | Pat’s Haddock & Tomato Bake",
      "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-amy-rubble-pats-haddock-tomato-bake.mp4",
      "poster": "/images/films/opr-amy-rubble-pats-haddock-tomato-bake-poster.jpg",
      "description": "Amy remembers her mum Pat through a dish made with love. People before recipes. Stories before ingredients.",
      "transcript": "Amy: “My mum Pat actually hated cooking.”\nRubble: “And this is her recipe?”\nAmy: “Everything she made was delicious and always made with love.”\nRubble: “That counts.”",
      "recipeLink": { "href": "/family-cookbook/community/45", "title": "Pat’s Haddock and Tomato Bake" },
      "uploadDate": "2026-10-20T13:10:00+01:00"
  },
  {
      "title": "Robin & Rubble | Mum’s Gingerbread",
      "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-robin-rubble-mums-gingerbread.mp4",
      "poster": "/images/films/opr-robin-rubble-mums-gingerbread-poster.jpg",
      "description": "Robin remembers his mum’s gingerbread, with a little help from Rubble. Some memories don’t need a photograph.",
      "transcript": "Visual description: Robin places a square of gingerbread on the kitchen worktop. Rubble watches, and Robin holds a piece beside him. The film closes on Robin’s mum’s gingerbread title and the OPR social card.",
      "uploadDate": "2026-10-20T13:11:00+01:00",
      "recipeSlug": "robin-vaughans-gingerbread"
  },
  {
      "title": "John & Rubble | Grandad’s Steak & Ale Pie",
      "video": "https://kag2qb9d0la7upu4.public.blob.vercel-storage.com/videos/opr-john-rubble-grandads-steak-ale-pie.mp4",
      "poster": "/images/films/opr-john-rubble-grandads-steak-ale-pie-poster.jpg",
      "description": "John shares his grandad’s steak and ale pie with Rubble. A family recipe and the memories that make it worth passing on.",
      "transcript": "John: “Grandad always used Guinness instead of red wine.”\nRubble: “So that was his secret?”\nJohn: “Partly. He always finished the rest of the can.”\nRubble: “Clever man.”",
      "recipeLink": { "href": "/family-cookbook/community/41", "title": "Grandad’s Steak and Ale Pie" },
      "uploadDate": "2026-10-20T13:12:00+01:00"
  },
  {
    title: "Ada & Rubble | Party Jollof",
    video: videoUrl("/videos/optimized-2026-10-21/ada-and-rubble-party-jollof.mp4"),
    poster: videoUrl("/posters/opr-ada-and-rubble-party-jollof-poster.jpg"),
    transcript:
      "Ada: “Ada’s party Jollof. The smoky bit is the secret. Not for you, Rubble. Too much Scotch bonnet.”",
    description:
      "Ada makes her smoky Nigerian party Jollof while Rubble offers to supervise, in this short OPR kitchen film.",
    captions: "/captions/opr-ada-and-rubble-party-jollof.vtt",
    recipeSlug: "adas-jollof-rice",
    uploadDate: "2026-10-05T19:18:00+01:00",
  },
  {
    title: "Dave & Rubble | The Timer",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-the-timer.mp4"),
    poster: videoUrl("/posters/opr-dave-and-rubble-the-timer-poster.jpg"),
    transcript:
      "Dave: “Twenty minutes. Then dinner.”\nRubble: “I’ve been ready since breakfast.”\nDave: “That was eight hours ago.”",
    description:
      "Dave sets a twenty-minute dinner timer while Rubble points out he has been ready to eat since breakfast, in this short OPR kitchen comedy.",
    captions: "/captions/opr-dave-and-rubble-the-timer.vtt",
    uploadDate: "2026-09-21T14:15:00+01:00",
  },
  {
    title: "Dave & Rubble | Does It Mention Me?",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-does-it-mention-me.mp4"),
    poster: videoUrl("/posters/opr-dave-and-rubble-does-it-mention-me-poster.jpg"),
    transcript:
      "Dave: “This has been in the family for years.”\nRubble: “Does it mention me?”\nDave: “It’s from 1984.”",
    description:
      "Dave shares a family recipe from 1984, and Rubble immediately wants to know whether the handwritten notes mention him, in this short OPR film.",
    captions: "/captions/opr-dave-and-rubble-does-it-mention-me.vtt",
    uploadDate: "2026-09-21T14:14:00+01:00",
  },
  {
    title: "Dave & Rubble | Taste Test",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-taste-test.mp4"),
    poster: videoUrl("/posters/opr-dave-and-rubble-taste-test-poster.jpg"),
    transcript:
      "Dave: “Needs a second opinion.”\nRubble: “Finally.”\nDave: “Mine.”",
    description:
      "Dave says dinner needs a second opinion. Rubble is ready to help, until Dave explains that he means his own, in this short OPR kitchen comedy.",
    captions: "/captions/opr-dave-and-rubble-taste-test.vtt",
    uploadDate: "2026-09-21T14:13:00+01:00",
  },
  {
    title: "Dave & Rubble | The Guest List",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-the-guest-list.mp4"),
    poster: "/images/opr-dave-and-rubble-the-guest-list-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-guest-list.vtt",
    transcript:
      "Dave: “Who should we invite Sunday?”\nRubble: “Whoever brings chicken.”\nDave: “That’s not really a guest list.”\nRubble: “It’s a filtering system.”",
    uploadDate: "2026-09-02T09:32:00+01:00",
  },
  {
    title: "Dave & Rubble | More Chicken",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-more-chicken.mp4"),
    poster: "/images/opr-dave-and-rubble-more-chicken-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-more-chicken.vtt",
    transcript:
      "Dave: “The notes say it needs more salt.”\nRubble: “The notes are wrong. It needs more chicken.”\nDave: “Every recipe doesn’t need more chicken.”\nRubble: “Every recipe needs more chicken.”",
    uploadDate: "2026-09-02T09:31:00+01:00",
  },
  {
    title: "Dave & Rubble | The Inheritance",
    video: videoUrl("/videos/optimized-2026-10-21/dave-and-rubble-the-inheritance.mp4"),
    poster: "/images/opr-dave-and-rubble-the-inheritance-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-inheritance.vtt",
    transcript:
      "Dave: “This book gets passed down one day.”\nRubble: “Can dogs inherit books?”\nDave: “Not legally.”\nRubble: “We’ll revisit that.”",
    uploadDate: "2026-09-02T09:30:00+01:00",
  },
  {
    title: "Dave & Rubble | The Handwritten Recipe",
    video: videoUrl("/videos/opr-dave-and-rubble-the-handwritten-recipe.mp4"),
    poster: "/images/opr-dave-and-rubble-the-handwritten-recipe-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-handwritten-recipe.vtt",
    transcript:
      "Dave: “Some recipes are too important to lose.”\nRubble: “Does it mention chicken?”\nDave: “It’s your first question every time.”\nRubble: “It’s an important question.”",
    uploadDate: "2026-08-22T18:00:00+01:00",
  },
  {
    title: "Dave & Rubble | The Story Behind It",
    video: videoUrl("/videos/opr-dave-and-rubble-the-story-behind-it.mp4"),
    poster: "/images/opr-dave-and-rubble-the-story-behind-it-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-story-behind-it.vtt",
    transcript:
      "Dave: “The recipe tells you what to cook.”\nRubble: “What tells you why?”\nDave: “The story behind it.”\nRubble: “And whether there’s chicken.”",
    uploadDate: "2026-08-22T18:00:00+01:00",
  },
  {
    title: "Dave & Rubble | Just a Taste",
    video: videoUrl("/videos/opr-dave-and-rubble-just-a-taste.mp4"),
    poster: "/images/opr-dave-and-rubble-just-a-taste-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-just-a-taste.vtt",
    transcript:
      "Dave: “That’s ready for the table.”\nRubble: “I should test it first.”\nDave: “That isn’t your job.”\nRubble: “It could be.”",
    uploadDate: "2026-08-22T18:00:00+01:00",
  },
  {
    title: "Dave & Rubble | Patience Is the Secret Ingredient",
    video: videoUrl("/videos/opr-dave-and-rubble-patience-is-the-secret-ingredient.mp4"),
    poster: "/images/opr-dave-and-rubble-patience-is-the-secret-ingredient-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-patience-is-the-secret-ingredient.vtt",
    transcript:
      "Dave: “Every recipe has a secret ingredient.”\nRubble: “Is it chicken?”\nDave: “It’s patience.”\nRubble: “I preferred chicken.”",
    uploadDate: "2026-08-22T12:00:00+01:00",
  },
  {
    title: "Dave & Rubble | The Chicken Nomination",
    video: videoUrl("/videos/opr-dave-and-rubble-the-chicken-nomination.mp4"),
    poster: "/images/opr-dave-and-rubble-the-chicken-nomination-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-chicken-nomination.vtt",
    transcript:
      "Dave: “Which dish should we cook next?”\nRubble: “The one with chicken.”\nDave: “That isn’t a nomination.”\nRubble: “It is now.”",
    uploadDate: "2026-08-22T12:00:00+01:00",
  },
  {
    title: "Dave & Rubble | Five Generations",
    video: videoUrl("/videos/opr-dave-and-rubble-five-generations.mp4"),
    poster: "/images/opr-dave-and-rubble-five-generations-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-five-generations.vtt",
    transcript:
      "Dave: “This recipe goes back five generations.”\nRubble: “Which generation invented gravy?”\nDave: “That’s not how family trees work.”",
    uploadDate: "2026-08-25T12:05:00+01:00",
  },
  {
    title: "Dave & Rubble | Before Your Time",
    video: videoUrl("/videos/opr-dave-and-rubble-before-your-time.mp4"),
    poster: "/images/opr-dave-and-rubble-before-your-time-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-before-your-time.vtt",
    transcript:
      "Dave: “That’s the whole family at Sunday lunch.”\nRubble: “I don’t see myself.”\nDave: “This was taken before you were born.”",
    uploadDate: "2026-08-25T12:06:00+01:00",
  },
  {
    title: "Dave & Rubble | The Measuring Spoon",
    video: videoUrl("/videos/opr-dave-and-rubble-the-measuring-spoon.mp4"),
    poster: "/images/opr-dave-and-rubble-the-measuring-spoon-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-measuring-spoon.vtt",
    transcript:
      "Dave: “Recipe says one level teaspoon.”\nRubble: “My professional measurement is one heaped spoon of chicken.”\nDave: “That’s not a measurement, that’s a preference.”",
    uploadDate: "2026-08-25T12:07:00+01:00",
  },
  {
    title: "Dave & Rubble | The Family Vote",
    video: videoUrl("/videos/opr-dave-and-rubble-the-family-vote.mp4"),
    poster: "/images/opr-dave-and-rubble-the-family-vote-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-family-vote.vtt",
    transcript:
      "Dave: “Which one should we cook tonight?”\nRubble: “Whichever one smells more like chicken.”\nDave: “You haven’t smelled either of them.”",
    uploadDate: "2026-08-25T12:07:00+01:00",
  },
  {
    title: "Dave & Rubble | Ten Out of Ten",
    video: videoUrl("/videos/opr-dave-and-rubble-ten-out-of-ten.mp4"),
    poster: "/images/opr-dave-and-rubble-ten-out-of-ten-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-ten-out-of-ten.vtt",
    transcript:
      "Dave: “Rate this recipe out of ten.”\nRubble: “Does it contain chicken?”\nDave: “No.”\nRubble: “One.”",
    uploadDate: "2026-08-25T12:08:00+01:00",
  },
  {
    title: "Dave & Rubble | The Substitution",
    video: videoUrl("/videos/opr-dave-and-rubble-the-substitution.mp4"),
    poster: "/images/opr-dave-and-rubble-the-substitution-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-the-substitution.vtt",
    transcript:
      "Dave: “This recipe calls for butter.”\nRubble: “Might I suggest chicken instead.”\nDave: “It’s a dessert, Rubble.”",
    uploadDate: "2026-08-25T12:08:00+01:00",
  },
  {
    title: "Dave & Rubble | Room at the Table",
    video: videoUrl("/videos/opr-dave-and-rubble-room-at-the-table.mp4"),
    poster: "/images/opr-dave-and-rubble-room-at-the-table-poster.jpg",
    captions: "/captions/opr-dave-and-rubble-room-at-the-table.vtt",
    transcript:
      "Dave: “There’s always a seat for another story.”\nRubble: “Does the seat come with dinner?”\nDave: “It comes with listening.”\nRubble: “I’ll wait.”",
    uploadDate: "2026-08-25T12:09:00+01:00",
  },
  {
    title: "Dave & Rubble | Your Nomination",
    video: videoUrl("/videos/opr-dave-and-rubble-your-nomination.mp4"),
    captions: "/captions/opr-dave-and-rubble-your-nomination.vtt",
    transcript:
      "Dave: “Nominate the family dish everyone should taste.”\nRubble: “Can I nominate Butter Chicken?”\nDave: “You do. Every week.”",
    uploadDate: "2026-08-21T12:00:00+00:00",
  },
  {
    title: "Dave & Rubble | Dish of the Week: Gautam & Shobha",
    video: videoUrl("/videos/opr-dave-and-rubble-gautam-shobha-dish-of-the-week.mp4"),
    captions: "/captions/opr-dave-and-rubble-gautam-shobha-dish-of-the-week.vtt",
    transcript:
      "Dave: “This week’s dish comes from Gautam and his mum, Shobha.”\nRubble: “Did they make one for me?”\nDave: “You can have the story.”",
    recipeSlug: "gautam-and-shobhas-tandoori-aloo-nazakat",
    uploadDate: "2026-08-21T12:00:00+00:00",
  },
  {
    title: "Dave & Rubble | The Longest Two Seconds",
    video: videoUrl("/videos/opr-dave-and-rubble-longest-two-seconds.mp4"),
    poster: "/images/opr-dave-and-rubble-longest-two-seconds-poster.jpg",
    transcript:
      "Visual description: Dave sets a kitchen timer while Rubble watches closely. They exchange a joke as the final seconds count down before the OPR social card appears.",
    uploadDate: "2026-08-20T12:00:00+00:00",
  },
  {
    title: "Dave & Rubble | Butter Chicken Recipe",
    video: videoUrl("/videos/opr-dave-and-rubble-butter-chicken-recipe.mp4"),
    poster: "/images/opr-dave-and-rubble-butter-chicken-recipe-poster.jpg",
    transcript:
      "Visual description: Dave stirs a steaming pan of Butter Chicken while Rubble watches beside the hob. They exchange a joke about the recipe before the OPR social card appears.",
    recipeSlug: "daves-butter-chicken",
    uploadDate: "2026-08-20T12:00:00+00:00",
  },
  {
    title: "Dave & Rubble | The Secret Ingredient",
    video: videoUrl("/videos/opr-dave-and-rubble-secret-ingredient.mp4"),
    poster: "/images/opr-dave-and-rubble-secret-ingredient-poster.jpg",
    transcript:
      "Dave: “It just needs one secret ingredient.”\nRubble: “Chicken?”\nDave: “Apparently.”",
    uploadDate: "2026-08-17T12:00:00+01:00",
  },
  {
    title: "Dave & Rubble | Quality Control",
    video: videoUrl("/videos/opr-dave-and-rubble-quality-control.mp4"),
    poster: "/images/opr-dave-and-rubble-quality-control-poster.jpg",
    transcript:
      "Dave: “Family recipe. Four generations. Really?”\nRubble: “Quality control.”",
  },
  {
    title: "Dave & Rubble | Dave's Butter Chicken",
    video: videoUrl("/videos/opr-dave-and-rubble-daves-butter-chicken.mp4"),
    transcript:
      "Dave: “You’ve been watching this pan for ages.”\nRubble: “I’m supervising the Butter Chicken.”\nDave: “Family recipe. No shortcuts.”",
    recipeSlug: "daves-butter-chicken",
  },
  {
    title: "Dave & Rubble | Sam's Soufflé",
    video: videoUrl("/videos/opr-dave-and-rubble-sams-souffle.mp4"),
    transcript:
      "Dave: “Sam says we mustn’t let it fall.”\nRubble: “Then stop talking to it.”\nDave: “Sam doesn’t need to know.”",
    uploadDate: "2026-08-14T12:00:00+01:00",
  },
  {
    title: "Dave & Rubble | Some Recipes Never Leave You",
    video: videoUrl("/videos/opr-dave-and-rubble-some-recipes-never-leave-you.mp4"),
    transcript:
      "Dave: “You remember this one, Rubble?”\nRubble: “Of course. Your mum’s beef casserole.”\nDave: “Some recipes never leave you.”",
    recipeSlug: "barbaras-beef-casserole",
  },
  {
    title: "Dave & Rubble | Some Recipes Are Made with a Little Extra Company",
    video: videoUrl("/videos/opr-dave-and-rubble-steak-story.mp4"),
    transcript:
      "Visual description: Dave prepares a steak recipe in the kitchen while Rubble keeps him company.",
  },
  {
    title: "Dave & Rubble | Finding an Old Family Recipe",
    video: videoUrl("/videos/opr-dave-and-rubble-old-family-recipe.mp4"),
    transcript:
      "Dave: “This one has been in the family for years. The best recipes are not just made; they are passed on.”",
  },
  {
    title: "Mummy Morris & Rubble | Dave’s Mum’s Beef Casserole",
    video: videoUrl("/videos/opr-mummy-morris-and-rubble-beef-casserole.mp4"),
    transcript:
      "Mummy Morris: “This is my generation’s special beef casserole.”\nRubble: “Can I have some?”\nMummy Morris: “No, but I will make you some dental sticks that I found on Other People’s Recipes.”",
    recipeSlug: "barbaras-beef-casserole",
    uploadDate: "2026-08-13T12:00:00+01:00",
  },
  {
    title: "Dave & Rubble | A Recipe Worth Passing On",
    video: videoUrl("/videos/opr-dave-and-rubble-recipe-worth-passing-on.mp4"),
    poster: "/images/opr-dave-and-rubble-recipe-worth-passing-on-poster.jpg",
    transcript: "Dave: “Every family has one recipe worth passing on.”",
  },
  {
    title: "Dave & Rubble | OPR Recipe of the Month",
    video: videoUrl("/videos/opr-dave-and-rubble-recipe-of-the-month.mp4"),
    transcript: "Dave: “Which one gets your vote?”",
  },
  {
    title: "Dave & Rubble | Cooking Together",
    video: videoUrl("/videos/opr-dave-and-rubble-kitchen-story-enhanced.mp4"),
    poster: "/images/opr-dave-and-rubble-kitchen-story-poster.jpg",
    transcript:
      "Rubble: “All right, Dave, pay attention. We are making dental sticks.”\nDave: “Okay, I am listening.”\nRubble: “Go to OPR if you want to make it.”",
    uploadDate: "2026-08-07T12:00:00+01:00",
  },
  film("Three Recipes, Three Stories | The OPR Cookbook", "three-recipes-three-stories", {
    transcript:
      "Visual description: No dialogue. Three finished family dishes are shown in turn, each presented at the table.",
  }),
  film("Ada’s Party Jollof Rice | A Recipe to Bring People Together", "adas-party-jollof-rice", {
    transcript:
      "Ada: “I’m recording this to upload onto OPR, so the dish becomes a part of everyone’s family.”",
    recipeSlug: "adas-jollof-rice",
  }),
  film(
    "Sam & Nadine’s Shepherd’s Pie | A Recipe Worth Passing On",
    "sam-and-nadines-shepherds-pie",
    {
      videoFile: "opr-sam-and-nadines-shepherds-pie-film",
      transcript:
        "Sam: “Now, Nadine, here is the secret. Aunty Sharon used Marmite and anchovies to enhance the lamb.”\nNadine: “Wow.”\nSam: “I’m uploading this video to OPR. So when you want to make it, just go there.”",
      recipeSlug: "sams-shepherds-pie",
    },
  ),
  film(
    "Krishna Anand’s Baingan Ka Bharta | From the Kitchen Drawer",
    "krishna-anands-baingan-ka-bharta-kitchen-drawer",
    {
      transcript:
        "Grandma Krishna: “Chaten, it’s completely charred.”\nChaten: “Like this, Grandma Krishna?”\nGrandma Krishna: “Perfect. The onion’s soft and pink. This degi mirch gives that beautiful colour.”\nChaten: “Wow!”\nGrandma Krishna: “Taste your favourite baingan ka bharta.”",
      recipeSlug: "krishna-anands-baingan-ka-bharta",
    },
  ),
  film(
    "Krishna Anand’s Baingan ka Bharta | A Family Recipe",
    "krishna-anands-baingan-ka-bharta-family-recipe",
    {
      transcript:
        "Chaten: “This is my Nani’s famous baingan recipe. I am recording it so it never dies. It is going straight onto OPR, so everyone can enjoy her cooking.”",
      recipeSlug: "krishna-anands-baingan-ka-bharta",
    },
  ),
  film("The OPR Idea | A Menu Written by the People", "the-opr-idea", {
    transcript:
      "Narrator: “At OPR, Other People’s Recipes, the public writes the menu. And when two people think their family makes it better, the town picks sides.”",
  }),
  film("A Menu Written by the People | The OPR Vision", "a-menu-written-by-the-people", {
    transcript: "Diner: “I learnt this recipe from my mother-in-law.”",
  }),
  film("Same Town. Same Dish. | The OPR Vision", "same-town-same-dish", {
    transcript: "Diner: “This recipe has been in my family for generations.”",
  }),
  film("A New Menu Every Month | The OPR Vision", "a-new-menu-every-month", {
    transcript:
      "Narrator: “What if the best recipes in Britain weren’t written by chefs? At OPR, Other People’s Recipes, the public writes the menu. Real restaurant that never stops changing.”",
  }),
];

// Newest first — actual publish order, not the order entries happen to sit
// in the array above. Every page that lists films relies on this ordering
// rather than sorting itself.
export const films: Film[] = filmsUnordered.map((entry) => {
  const slug = filmSlug(entry);
  const enriched = {...entry, ...filmEnrichment[slug], ...(filmPosters[slug] ? { poster: filmPosters[slug] } : {})};
  const revision = filmVideoRevisions[filmSlug(entry)];
  if (!revision) return enriched;
  return {
    ...enriched,
    ...revision,
    transcript: `${enriched.transcript ?? ""}\n\nEnd card: Other People’s Recipes. otherpeoplesrecipes.co.uk. Instagram and TikTok: @opr_uk. All our socials: otherpeoplesrecipes.co.uk/links. Love a good drink too? otherpeoplescocktails.co.uk. 18+ for alcoholic recipes. Drink responsibly.`,
  };
}).sort(
  (a, b) => new Date(filmUploadDate(b)).getTime() - new Date(filmUploadDate(a)).getTime(),
);
