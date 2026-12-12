// Behaviour and practical-skill ratings printed on the report sheet.
// Ratings are stored on the result as an object of label -> score (1–5).

export const BEHAVIOUR_SKILLS = [
  'Punctuality',
  'Attentiveness',
  'Neatness',
  'Reliability & Honesty',
  'Sense of Responsibility',
  'Politeness',
  'Perseverance',
  'Relationship with others',
  'Relationship with staff',
  'Self Control',
]

export const PRACTICAL_SKILLS = ['Handwriting', 'Fluency', 'Games & Sports', 'Drawing & Painting']

export const RATING_COLUMNS = [5, 4, 3, 2, 1]

export const RATING_LABELS = {
  5: 'Excellent',
  4: 'Good',
  3: 'Fairly Good',
  2: 'Poor',
  1: 'Very Poor',
}

export function averageRating(ratings, labels) {
  const values = labels
    .map((label) => Number(ratings?.[label]))
    .filter((value) => Number.isFinite(value) && value > 0)
  if (!values.length) return null
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10
}
