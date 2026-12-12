export const SCHOOL = {
  name: 'Pathfinders Islamic Model Schools',
  shortName: 'Pathfinders',
  tagline: 'Building Knowledge. Nurturing Faith. Shaping Tomorrow.',
  location: 'Ilorin, Kwara State',
  address:
    '5 Arikewuyo Lane (Arikewuyo Street), behind Gomola Complex/Building, off Unity Road, Ilorin, Kwara State, Nigeria.',
  hours: 'Monday – Saturday, 7:40 AM – 4:00 PM',
  admissionsEmail: null, // To be supplied by the school before launch.
  socials: [], // Add official Facebook page URLs here once supplied by the school.
}

export const PHONE = {
  display: '0802 666 5485',
  tel: '+2348026665485',
  whatsapp: '2348026665485',
}

export const ADMISSIONS_PHONE = {
  display: '0818 743 9430',
  tel: '+2348187439430',
  whatsapp: '2348187439430',
}

export const WHATSAPP_MESSAGE =
  'Assalamu alaikum. I would like to enquire about admission at Pathfinders Islamic Model Schools, Ilorin.'

export const whatsappLink = (number = PHONE.whatsapp, message = WHATSAPP_MESSAGE) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`

const MAP_QUERY = `${SCHOOL.name}, ${SCHOOL.address}`

export const MAP_EMBED_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(
  MAP_QUERY
)}&t=&z=15&ie=UTF8&iwloc=&output=embed`

export const MAP_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  MAP_QUERY
)}`

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Academics', to: '/academics' },
  { label: 'Classes', to: '/classes' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'School Life', to: '/school-life' },
  { label: 'News & Events', to: '/news' },
  { label: 'Results', to: '/results' },
  { label: 'Contact', to: '/contact' },
]

export const FEATURES = [
  {
    icon: 'GraduationCap',
    title: 'Academic Excellence',
    text: 'A structured, well-taught curriculum delivered by committed teachers who hold every student to a high standard of understanding and effort.',
  },
  {
    icon: 'BookOpen',
    title: 'Islamic Upbringing',
    text: 'Qur’anic studies, Islamic knowledge and daily guidance that help students understand and live their faith with confidence.',
  },
  {
    icon: 'ShieldCheck',
    title: 'Moral Discipline',
    text: 'Clear expectations, respectful conduct and consistent mentorship that shape honest, responsible and self-disciplined young people.',
  },
  {
    icon: 'HeartHandshake',
    title: 'Supportive Learning Environment',
    text: 'A caring school community where students feel known, encouraged and safe to ask questions, grow and achieve.',
  },
]

export const PROGRAMMES = [
  {
    level: 'Junior Secondary Education',
    levelShort: 'Junior School',
    description:
      'A strong foundation across core subjects, with Islamic upbringing woven into everyday school life.',
    classes: ['JSS 1', 'JSS 2', 'JSS 3'],
    icon: 'Layers',
  },
  {
    level: 'Senior Secondary Education',
    levelShort: 'Senior School',
    description:
      'Focused, disciplined study that prepares students for the next stage of their academic journey.',
    classes: ['SSS 1', 'SSS 2', 'SSS 3'],
    icon: 'Compass',
  },
]

export const ADMISSION_CLASSES = ['JSS 1', 'JSS 2', 'JSS 3', 'SSS 1', 'SSS 2', 'SSS 3']

export const GALLERY = [
  {
    src: '/images/hero.jpg',
    alt: 'Students writing attentively at their desks in a bright classroom',
    title: 'Focused learning',
    category: 'Classroom Learning',
    span: 'tall',
  },
  {
    src: '/images/quran.jpg',
    alt: 'Students seated on a carpet reading the Qur’an in a bright classroom',
    title: 'Qur’anic studies',
    category: 'Islamic Education',
    span: 'normal',
  },
  {
    src: '/images/assembly.jpg',
    alt: 'Students gathered in rows for a morning assembly in the school courtyard',
    title: 'Morning assembly',
    category: 'School Events',
    span: 'normal',
  },
  {
    src: '/images/science.jpg',
    alt: 'Students in lab coats working with laboratory equipment',
    title: 'Practical science',
    category: 'Students’ Activities',
    span: 'tall',
  },
  {
    src: '/images/teachers.jpg',
    alt: 'A teacher guiding two students with a notebook in a school corridor',
    title: 'Guidance and mentorship',
    category: 'Teachers & Students',
    span: 'normal',
  },
  {
    src: '/images/library.jpg',
    alt: 'Students reading quietly at tables in a well-stocked school library',
    title: 'The school library',
    category: 'Classroom Learning',
    span: 'normal',
  },
  {
    src: '/images/about.jpg',
    alt: 'The school courtyard with trees, covered walkways and classroom buildings',
    title: 'Our campus environment',
    category: 'School Environment',
    span: 'tall',
  },
  {
    src: '/images/campus-life.jpg',
    alt: 'Students studying together on benches under a tree in the school courtyard',
    title: 'Learning together',
    category: 'Students’ Activities',
    span: 'normal',
  },
]

export const GALLERY_CATEGORIES = [
  'All',
  'Classroom Learning',
  'Islamic Education',
  'Students’ Activities',
  'School Events',
  'Teachers & Students',
  'School Environment',
]

// Demonstration content for layout preview. Replace with verified school announcements.
export const NEWS = [
  {
    slug: 'admissions-what-parents-should-know',
    title: 'Admissions: What Parents Should Know',
    category: 'Admissions',
    date: '2026-11-28',
    dateLabel: '28 November 2026',
    image: '/images/student.jpg',
    imageAlt: 'A smiling student in uniform holding a book on the school campus',
    excerpt:
      'A simple guide to the classes on offer, the application process and the steps that follow after a form is submitted.',
    body: [
      'Choosing a secondary school is one of the most important decisions a family makes. This sample article is placed here to demonstrate how admissions announcements will appear on the website.',
      'Applications are currently offered into Junior Secondary School (JSS 1–3) and Senior Secondary School (SSS 1–3). Parents and guardians can complete the online application form, after which the admissions office reviews the submission and contacts the family.',
      'Submitting an application does not mean admission has been granted. Families are encouraged to call the admissions line if they have questions at any stage.',
    ],
  },
  {
    slug: 'building-a-reading-culture',
    title: 'Building a Reading Culture in Our School',
    category: 'Academics',
    date: '2026-11-14',
    dateLabel: '14 November 2026',
    image: '/images/library.jpg',
    imageAlt: 'Students reading quietly in the school library',
    excerpt:
      'Why a quiet library and a habit of reading remain central to how our students think, write and perform academically.',
    body: [
      'This is demonstration content showing how academic updates will be published on the website.',
      'Reading broadens understanding, strengthens vocabulary and builds the patience required for serious study. The school library gives students a calm place to read beyond the classroom and to explore subjects at their own pace.',
      'Parents can support this habit at home by setting aside a regular reading time and asking their children about what they are learning.',
    ],
  },
  {
    slug: 'character-first-moral-discipline',
    title: 'Character First: Our Approach to Moral Discipline',
    category: 'School Life',
    date: '2026-10-30',
    dateLabel: '30 October 2026',
    image: '/images/teachers.jpg',
    imageAlt: 'A teacher speaking with two students in a school corridor',
    excerpt:
      'Discipline at Pathfinders is about formation, not punishment — guiding students towards responsibility and good character.',
    body: [
      'This sample article demonstrates the layout for school-life stories and announcements.',
      'Good character is built through consistent expectations, respectful relationships and honest correction. Teachers work closely with students so that discipline is understood as a path to responsibility rather than a penalty.',
      'Islamic upbringing and conventional education meet here: both ask the student to think carefully, act honourably and treat others with respect.',
    ],
  },
  {
    slug: 'preparing-for-a-new-academic-session',
    title: 'Preparing for a New Academic Session',
    category: 'Announcements',
    date: '2026-10-06',
    dateLabel: '6 October 2026',
    image: '/images/assembly.jpg',
    imageAlt: 'Students at a morning assembly in the school courtyard',
    excerpt:
      'A demonstration notice showing how the school will share term dates, resumption details and important reminders.',
    body: [
      'This is demonstration content. Official term dates, resumption information and circulars will be published here by the school administration.',
      'Parents and guardians should check this section regularly and confirm any critical information by calling the school office.',
    ],
  },
]

export const VALUES = [
  { title: 'Knowledge', text: 'Serious, curious and disciplined learning.' },
  { title: 'Faith', text: 'Islamic knowledge lived with understanding and sincerity.' },
  { title: 'Character', text: 'Honesty, respect and responsibility in all things.' },
  { title: 'Excellence', text: 'Doing one’s best, consistently and with humility.' },
]

export const ADMISSION_STEPS = [
  {
    number: '01',
    title: 'Submit Application',
    text: 'Complete the online application form with accurate details about the student, parent or guardian, and previous school.',
  },
  {
    number: '02',
    title: 'Application Review',
    text: 'The admissions office reviews the submitted application and contacts the family to discuss the next stage.',
  },
  {
    number: '03',
    title: 'Admission Confirmation',
    text: 'Only after review and direct communication with the school is an applicant offered admission.',
  },
]
