export const CLASSES = [
  {
    id: 'jss-1',
    name: 'JSS 1',
    level: 'Junior Secondary',
    summary:
      'A strong first year of secondary school, building study habits and confidence across core subjects.',
    subjects: [
      'English Studies',
      'Mathematics',
      'Hifdhul Qur’an',
      'Fine Art',
      'Islamic Studies',
      'Arabic',
      'National Value',
      'Business Studies',
      'ICT',
      'PVS',
      'Intermediate Science',
      'PHE',
      'Yoruba',
      'History',
    ],
  },
  {
    id: 'jss-2',
    name: 'JSS 2',
    level: 'Junior Secondary',
    summary:
      'Consolidating junior secondary foundations with more independent reading, practical work and revision.',
    subjects: [
      'English Studies',
      'Mathematics',
      'Hifdhul Qur’an',
      'Fine Art',
      'Islamic Studies',
      'Arabic',
      'National Value',
      'Business Studies',
      'PVS',
      'BST 1',
      'BST 2',
      'Yoruba',
      'History',
    ],
  },
  {
    id: 'jss-3',
    name: 'JSS 3',
    level: 'Junior Secondary',
    summary:
      'The final junior secondary year, consolidating three years of study and preparing students for senior secondary education.',
    subjects: [
      'English Studies',
      'Mathematics',
      'Hifdhul Qur’an',
      'Fine Art',
      'Islamic Studies',
      'Arabic',
      'National Value',
      'Business Studies',
      'PVS',
      'BST 1',
      'BST 2',
      'Yoruba',
      'History',
    ],
  },
  {
    id: 'sss-1',
    name: 'SSS 1',
    level: 'Senior Secondary',
    summary:
      'Senior secondary study begins, with focused subject work and steady preparation for external examinations.',
    subjects: [
      'English Language',
      'Mathematics',
      'Deen',
      'Computer (ICT)',
      'Agric. Science',
      'Civic Education',
      'Arabic',
      'Further Maths / Yoruba',
      'Biology',
      'Chemistry / Govt / Comm.',
      'Physics / Lit / Account',
      'Tahfidhul Qur’an',
      'Trade',
      'Economics',
      'Garment',
      'Geography',
    ],
  },
  {
    id: 'sss-2',
    name: 'SSS 2',
    level: 'Senior Secondary',
    summary:
      'A decisive year of senior study, with revision, practice tests and close academic mentoring.',
    subjects: [
      'English Language',
      'Mathematics',
      'Deen',
      'Computer (ICT)',
      'Agric. Science',
      'Civic Education',
      'Arabic',
      'Further Maths / Yoruba',
      'Biology',
      'Chemistry / Govt / Comm.',
      'Physics / Lit / Account',
      'Tahfidhul Qur’an',
      'Trade',
      'Economics',
      'Garment',
      'Geography',
    ],
  },
  {
    id: 'sss-3',
    name: 'SSS 3',
    level: 'Senior Secondary',
    summary:
      'The final senior year, with intensive WAEC and NECO preparation, revision and exam practice.',
    subjects: [
      'English Language',
      'Mathematics',
      'Deen',
      'Computer (ICT)',
      'Agric. Science',
      'Civic Education',
      'Arabic',
      'Further Maths / Yoruba',
      'Biology',
      'Chemistry / Govt / Comm.',
      'Physics / Lit / Account',
      'Tahfidhul Qur’an',
      'Trade',
      'Economics',
      'Garment',
      'Geography',
    ],
  },
]

export const classById = (id) => CLASSES.find((item) => item.id === id) ?? null
export const classByName = (name) =>
  CLASSES.find((item) => item.name.toLowerCase() === String(name ?? '').trim().toLowerCase()) ?? null

export const findClass = (idOrName) => classById(idOrName) ?? classByName(idOrName)

export const STUDY_RESOURCES = [
  {
    title: 'Subject outline',
    text: 'Ask your subject teacher for the current term outline and the topics being covered each week.',
  },
  {
    title: 'Class notes and past questions',
    text: 'Class notes are issued in school. Revision questions are available from subject teachers.',
  },
  {
    title: 'Practice quizzes',
    text: 'Use the CBT practice quizzes on this page to check your understanding before a test.',
  },
  {
    title: 'Term results',
    text: 'Check published term results with your admission number on the results page.',
  },
]
