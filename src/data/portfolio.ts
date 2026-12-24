export interface TechItem {
  name: string;
  label?: string;
  icon: string;
  url: string;
  note?: string;
  /** Dark vector icons need light brightness inversion at rest on dark glass cards */
  invertAtRest?: boolean;
}

export interface ExperienceItem {
  position: string;
  company: string;
  period: string;
  yearLabel: string;
  description: string;
  highlights: string[];
  tags: string[];
}

export interface DisciplineCard {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  label: string;
  tools: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  score: string;
}

export const PORTFOLIO = {
  developer: {
    initials: 'CA',
    firstName: 'Chinmay',
    lastName: 'Agrawal',
    fullName: 'Chinmay Agrawal',
    headline: 'Aspiring Big Data Engineer',
    academicBadge: '3rd Year B.Tech CSE (Big Data) · NIIT University',
    rotatingRoles: [
      { top: 'Big Data', bottom: 'Engineer' },
      { top: 'UI/UX', bottom: 'Designer' },
      { top: 'Game', bottom: 'Developer' },
    ],
    location: 'Kota, Rajasthan, India',
  },

  contact: {
    email: 'chinmayagrawal666@gmail.com',
    phone: '+91 8209537749',
    phoneHref: 'tel:+918209537749',
    linkedin: 'https://www.linkedin.com/in/chinmay--agrawal',
    linkedinDisplay: 'linkedin.com/in/chinmay--agrawal',
    github: 'https://github.com/Stank-Bravo',
    githubDisplay: 'github.com/Stank-Bravo',
  },

  about: {
    eyebrow: 'About Me',
    description:
      'B.Tech Computer Science student at NIIT University specialising in Big Data. Focused on data engineering and data science — building distributed pipelines, working with large-scale datasets, and turning raw data into actionable insights. Proven ability to ship end-to-end projects using PySpark, Python, and Streamlit, complemented by hands-on UI/UX design and game development experience.',
  },

  disciplines: [
    {
      id: 'big-data',
      title: 'BIG DATA',
      subtitle: 'Distributed pipelines & data engineering',
      description:
        'Ingesting, cleaning, and transforming multi-million-row datasets with PySpark DataFrames, SQL, NoSQL stores, and interactive analytics dashboards.',
      label: 'STACK & TOOLS',
      tools: ['SQL', 'Apache Spark', 'PySpark', 'Python', 'Java', 'Scala', 'Hadoop', 'Kafka*', 'MongoDB', 'Cassandra', 'Jenkins', 'Pandas', 'Plotly', 'Streamlit'],
    },
    {
      id: 'ui-ux',
      title: 'UI / UX',
      subtitle: 'Human-centered interfaces & prototypes',
      description:
        'Wireframes, interactive prototypes, mock-ups, and responsive, accessible design systems crafted for clear developer handoff and motion storytelling.',
      label: 'DESIGN & MOTION',
      tools: ['Figma', 'Framer', 'Notion', 'Adobe After Effects', 'Wireframing', 'Accessibility'],
    },
    {
      id: 'game-dev',
      title: 'GAME DEV',
      subtitle: 'Interactive 3D worlds & esports ops',
      description:
        'Exploring real-time 3D environments, asset modelling, and interactive gameplay experiences — backed by hands-on esports club and tournament booth operations.',
      label: 'ENGINES & 3D',
      tools: ['Unity', 'Unreal Engine', 'Blender', 'Esports Operations', 'Event Tech'],
    },
  ] as DisciplineCard[],

  experiences: [
    {
      position: 'Member',
      company: 'The Esports Club',
      period: 'July 2025 – Present',
      yearLabel: 'NOW',
      description:
        'Active member contributing to club operations and event coordination across campus gaming and esports initiatives.',
      highlights: ['Contributing to club operations and event coordination.'],
      tags: ['Operations', 'Event Coordination', 'Esports'],
    },
    {
      position: 'Predator Booth Admin',
      company: 'Acer · Asia Pacific Predator League 2026',
      period: 'Jan 2026',
      yearLabel: '2026',
      description:
        'Managed the Predator gaming booth at Asia Pacific Predator League 2026 as part of the organising team, overseeing setup, equipment, and attendee flow for thousands of participants.',
      highlights: [
        'Coordinated booth operations end-to-end — device setup, game rotation, and troubleshooting.',
        'Maintained smooth attendee flow and experience across thousands of event participants.',
      ],
      tags: ['Hardware Setup', 'Troubleshooting', 'Live Events'],
    },
    {
      position: 'UI/UX Designer',
      company: 'LaunchED',
      period: 'Jan 2025 – April 2025',
      yearLabel: '2025',
      description:
        'Built wireframes, prototypes, and mock-ups to communicate design ideas clearly to development teams, applying responsive design and accessibility standards across projects.',
      highlights: [
        'Strengthened structured documentation and cross-team communication with engineering teams.',
        'Applied responsive design and accessibility standards — attention to detail that translates directly to reliable data systems.',
      ],
      tags: ['Figma', 'Wireframes', 'Prototyping', 'Accessibility'],
    },
  ] as ExperienceItem[],

  featuredProject: {
    index: '01',
    title: 'NYC Yellow Taxi Analytics Pipeline',
    period: 'JULY 2026',
    category: 'Big Data Pipeline · End-to-End Analytics',
    tech: ['PySpark 3.4.3', 'Python', 'Pandas', 'Streamlit', 'Plotly', 'Git'],
    summary:
      'Built an end-to-end big data pipeline ingesting and processing 2.7M+ real NYC taxi trip records from NYC TLC open data in Parquet format, delivering an interactive Streamlit dashboard.',
    bullets: [
      'Performed distributed data cleaning, null removal, and outlier filtering using PySpark DataFrames, reducing the dataset to 2,721,041 valid records.',
      'Engineered features including pickup hour, trip duration (mins), and weekday/weekend classification for downstream analysis.',
      'Aggregated hourly trip demand and fare metrics, uncovering peak demand at 6 PM (195k+ trips) and $18.61 avg weekday vs $17.84 weekend fare.',
      'Delivered an interactive Streamlit dashboard with KPI cards, Plotly bar charts, fare distribution histogram, and live data explorer table.',
    ],
    metrics: [
      { label: 'Raw Records Ingested', value: '2.7M+', sub: 'NYC TLC Parquet' },
      { label: 'Valid Cleaned Records', value: '2,721,041', sub: 'PySpark DataFrames' },
      { label: 'Peak Demand Hour', value: '6 PM', sub: '195k+ trips' },
      { label: 'Weekday vs Weekend', value: '$18.61 / $17.84', sub: 'Average fare' },
    ],
    githubUrl: 'https://github.com/Stank-Bravo',
  },

  verifiedHighlights: [
    {
      index: '02',
      title: 'Sinusoid Tech Fest',
      category: 'Leadership · University Event (2025)',
      tech: 'Team Lead · Operations · Cross-team Coordination',
      description:
        'Served as University Tech Fest Team Lead for Sinusoid (2025), coordinating teams and technical festival initiatives at NIIT University.',
      meta: 'Verified from resume certifications',
      linkLabel: 'View LinkedIn',
      linkUrl: 'https://www.linkedin.com/in/chinmay--agrawal',
    },
    {
      index: '03',
      title: 'UI/UX Design Systems',
      category: 'LaunchED Certified Designer (2025)',
      tech: 'Figma · Wireframes · Prototypes · Accessibility',
      description:
        'Designed responsive, accessible wireframes, prototypes, and mock-ups during the Jan–Apr 2025 LaunchED UI/UX Designer role.',
      meta: 'Verified from resume experience',
      linkLabel: 'View LinkedIn',
      linkUrl: 'https://www.linkedin.com/in/chinmay--agrawal',
    },
    {
      index: '04',
      title: 'Asia Pacific Predator League',
      category: 'Acer Booth Admin (Jan 2026)',
      tech: 'Device Setup · Game Rotation · Troubleshooting',
      description:
        'Part of the organising team managing the Predator gaming booth end-to-end for thousands of participants.',
      meta: 'Verified from resume experience',
      linkLabel: 'View GitHub',
      linkUrl: 'https://github.com/Stank-Bravo',
    },
  ],

  /**
   * Inverted pyramid layout for the Tech Stack Hub (9 - 7 - 5 - 3 = 24 tiles).
   * Contains ONLY technologies from Chinmay Agrawal's resume + user prompt.
   * Every CDN URL below was verified HTTP 200 OK during environment testing.
   */
  techPyramid: [
    [
      { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', url: 'https://www.python.org/' },
      { name: 'Java', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg', url: 'https://www.java.com/' },
      { name: 'Scala', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scala/scala-original.svg', url: 'https://www.scala-lang.org/' },
      { name: 'SQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuresqldatabase/azuresqldatabase-original.svg', url: 'https://en.wikipedia.org/wiki/SQL' },
      { name: 'Apache Spark', label: 'Spark', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apachespark/apachespark-original.svg', url: 'https://spark.apache.org/' },
      { name: 'PySpark', icon: 'https://cdn.simpleicons.org/apachespark/E25A1C', url: 'https://spark.apache.org/docs/latest/api/python/' },
      { name: 'Hadoop', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/hadoop/hadoop-original.svg', url: 'https://hadoop.apache.org/' },
      { name: 'Kafka*', label: 'Kafka*', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/apachekafka/apachekafka-original.svg', url: 'https://kafka.apache.org/', note: 'Listed with asterisk (*) on resume', invertAtRest: true },
      { name: 'Jenkins', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jenkins/jenkins-original.svg', url: 'https://www.jenkins.io/' },
    ],
    [
      { name: 'MongoDB', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg', url: 'https://www.mongodb.com/' },
      { name: 'Cassandra', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cassandra/cassandra-original.svg', url: 'https://cassandra.apache.org/' },
      { name: 'Pandas', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg', url: 'https://pandas.pydata.org/', invertAtRest: true },
      { name: 'Plotly', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/plotly/plotly-original.svg', url: 'https://plotly.com/' },
      { name: 'Streamlit', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/streamlit/streamlit-original.svg', url: 'https://streamlit.io/' },
      { name: 'Git', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', url: 'https://git-scm.com/' },
      { name: 'GitHub', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', url: 'https://github.com/Stank-Bravo', invertAtRest: true },
    ],
    [
      { name: 'Unity', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-original.svg', url: 'https://unity.com/', invertAtRest: true },
      { name: 'Unreal Engine', label: 'Unreal', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unrealengine/unrealengine-original.svg', url: 'https://www.unrealengine.com/', invertAtRest: true },
      { name: 'Blender', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/blender/blender-original.svg', url: 'https://www.blender.org/' },
      { name: 'Google Colab', label: 'Colab', icon: 'https://cdn.simpleicons.org/googlecolab/F9AB00', url: 'https://colab.research.google.com/' },
      { name: 'Figma', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg', url: 'https://www.figma.com/' },
    ],
    [
      { name: 'Framer', icon: 'https://cdn.simpleicons.org/framer/FFFFFF', url: 'https://www.framer.com/' },
      { name: 'Notion', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/notion/notion-original.svg', url: 'https://www.notion.so/', invertAtRest: true },
      { name: 'Adobe After Effects', label: 'After FX', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/aftereffects/aftereffects-original.svg', url: 'https://www.adobe.com/products/aftereffects.html' },
    ],
  ] as TechItem[][],

  education: [
    {
      degree: 'B.Tech CSE (Big Data)',
      institution: 'NIIT University',
      period: '2024 – 2028',
      score: 'CGPA 9.11',
    },
    {
      degree: 'Higher Education (PCM)',
      institution: 'Sir Padampat Singhania School',
      period: '2022',
      score: 'Percentage 78%',
    },
    {
      degree: 'Secondary Education',
      institution: 'Sir Padampat Singhania School',
      period: '2020',
      score: 'Percentage 91%',
    },
  ] as EducationItem[],

  certifications: [
    { title: 'LaunchED Certified UI/UX Designer', year: '2025' },
    { title: 'University Tech Fest Team Lead, Sinusoid', year: '2025' },
    { title: "NCC 'A' Certificate", year: '2017–2020' },
  ],

  languages: [
    { name: 'English', level: 'Fluent' },
    { name: 'Hindi', level: 'Fluent' },
    { name: 'Japanese', level: 'Intermediate' },
    { name: 'Russian', level: 'Basic' },
  ],
};
