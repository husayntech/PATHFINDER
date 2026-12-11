// Every string, image and section flag the visual editor can change.
// Components read these through the content provider; this file is only the
// built-in fallback used before anything has been published.
export const DEFAULTS = {
  'home.hero.eyebrow': {
    kind: 'text',
    section: 'Home · Hero',
    label: 'Hero tagline',
    default: { value: 'Building Knowledge, Nurturing Faith, Shaping Tomorrow.' },
  },
  'home.hero.title1': {
    kind: 'text',
    section: 'Home · Hero',
    label: 'Hero heading — line 1',
    default: { value: 'Welcome to' },
  },
  'home.hero.title2': {
    kind: 'text',
    section: 'Home · Hero',
    label: 'Hero heading — line 2',
    default: { value: 'Pathfinders' },
  },
  'home.hero.title3': {
    kind: 'text',
    section: 'Home · Hero',
    label: 'Hero heading — line 3',
    default: { value: 'Islamic College' },
  },
  'home.hero.text': {
    kind: 'richtext',
    section: 'Home · Hero',
    label: 'Hero description',
    default: {
      value:
        'At Pathfinders Islamic College, we believe education should develop both the mind and character. We combine quality conventional education with sound Islamic upbringing to nurture knowledgeable, disciplined and responsible individuals prepared for the future.',
    },
  },
  'home.hero.image': {
    kind: 'image',
    section: 'Home · Hero',
    label: 'Hero image',
    default: {
      src: '/images/school-logo.png',
      alt: 'The Pathfinders Islamic College crest',
    },
  },
  'home.about.eyebrow': {
    kind: 'text',
    section: 'Home · About',
    label: 'About eyebrow',
    default: { value: 'About Our School' },
  },
  'home.about.title': {
    kind: 'text',
    section: 'Home · About',
    label: 'About heading',
    default: { value: 'Discover Pathfinders' },
  },
  'home.about.text': {
    kind: 'richtext',
    section: 'Home · About',
    label: 'About introduction',
    default: {
      value:
        'Pathfinders Islamic College is a secondary school in Ilorin, Kwara State, bringing together quality conventional education and sound Islamic upbringing within one learning community.',
    },
  },
  'home.about.body': {
    kind: 'richtext',
    section: 'Home · About',
    label: 'About body text',
    default: {
      value:
        'Our educational philosophy is simple: knowledge and character belong together. Students are taught to think clearly, learn deeply and live with integrity — guided by dedicated teachers who know them by name.',
    },
  },
  'home.about.image': {
    kind: 'image',
    section: 'Home · About',
    label: 'About photograph',
    default: {
      src: '/images/about.jpg',
      alt: 'The Pathfinders Islamic College campus courtyard with trees and covered walkways',
    },
  },
  'home.about.imageSmall': {
    kind: 'image',
    section: 'Home · About',
    label: 'About inset photograph',
    default: { src: '/images/library.jpg', alt: 'Students reading in the school library' },
  },
  'home.vision.statement': {
    kind: 'richtext',
    section: 'Home · Vision & Mission',
    label: 'Vision statement',
    default: {
      value:
        '“The school’s official vision statement will be published here once approved by the school leadership.”',
    },
  },
  'home.mission.statement': {
    kind: 'richtext',
    section: 'Home · Vision & Mission',
    label: 'Mission statement',
    default: {
      value:
        '“The school’s official mission statement will be published here once approved by the school leadership.”',
    },
  },
  'home.admissions.title': {
    kind: 'text',
    section: 'Home · Admissions',
    label: 'Admissions heading',
    default: { value: 'Give your child a foundation for knowledge, faith and excellence.' },
  },
  'home.admissions.text': {
    kind: 'richtext',
    section: 'Home · Admissions',
    label: 'Admissions description',
    default: {
      value:
        'Begin your child’s educational journey with Pathfinders Islamic College. We welcome parents and guardians seeking quality secondary education combined with Islamic upbringing.',
    },
  },
  'home.admissions.headboy.image': {
    kind: 'image',
    section: 'Home · Admissions',
    label: 'Head Boy portrait',
    default: {
      src: '/images/head-boy.jpg',
      alt: 'The Pathfinders Islamic College head boy in school uniform on campus',
    },
  },
  'home.admissions.headgirl.image': {
    kind: 'image',
    section: 'Home · Admissions',
    label: 'Head Girl portrait',
    default: {
      src: '/images/head-girl.jpg',
      alt: 'The Pathfinders Islamic College head girl in school uniform on campus',
    },
  },
  'news.admissions-what-parents-should-know.image': {
    kind: 'image',
    section: 'News & Events · Cards',
    label: 'Admissions article image',
    default: {
      src: '/images/student.jpg',
      alt: 'A smiling student in uniform holding a book on the school campus',
    },
  },
  'news.building-a-reading-culture.image': {
    kind: 'image',
    section: 'News & Events · Cards',
    label: 'Reading culture article image',
    default: {
      src: '/images/library.jpg',
      alt: 'Students reading quietly in the school library',
    },
  },
  'news.character-first-moral-discipline.image': {
    kind: 'image',
    section: 'News & Events · Cards',
    label: 'Moral discipline article image',
    default: {
      src: '/images/teachers.jpg',
      alt: 'A teacher speaking with two students in a school corridor',
    },
  },
  'news.preparing-for-a-new-academic-session.image': {
    kind: 'image',
    section: 'News & Events · Cards',
    label: 'New academic session article image',
    default: {
      src: '/images/assembly.jpg',
      alt: 'Students at a morning assembly in the school courtyard',
    },
  },
}
