export const LINKS = {
  github: 'https://github.com/SpasZahariev',
  linkedin: 'https://www.linkedin.com/in/spaszahariev/',
  email: 'mailto:spas.zah@gmail.com',
  phone: 'tel:+41762120497',
};

export interface Job {
  company: string;
  role: string;
  period: string;
  stack: string[];
  /** `result` is what a skimming reader should take away; `how` is the rest */
  achievements: { result: string; how: string }[];
}

export const JOBS: Job[] = [
  {
    company: 'EPAM Systems',
    role: 'Software Engineer Lead',
    period: 'Dec 2024 - Present',
    stack: ['Python', 'SQL', 'Azure Purview'],
    achievements: [
      {
        result: 'Auditors can trace data from source to storage.',
        how: 'Architected and led the team in building a Python workflow that parses SQL lineage from multiple analytics data warehouses and publishes it to Azure Purview every day.',
      },
      {
        result: 'Mentoring and assessing engineers.',
        how: 'Serve on internal expert assessment committees and run technical interviews.',
      },
    ],
  },
  {
    company: 'EPAM Systems',
    role: 'Senior Software Engineer',
    period: 'Oct 2021 - Dec 2024',
    stack: ['Java', 'Azure', 'REST', 'SOAP'],
    achievements: [
      {
        result: 'Around 500K metadata records synchronised per day.',
        how: 'Led a team delivering a Java-based, Azure-hosted service across multiple systems. It keeps data required by regulators current, reducing audit and fine risk.',
      },
      {
        result: 'A mainframe SOAP service opened up as a REST API.',
        how: 'Designed and implemented the Java adapter microservice, so clients could integrate with standard HTTP-based tooling.',
      },
    ],
  },
  {
    company: 'JPMorgan Chase',
    role: 'Software Engineer',
    period: 'Sep 2019 - Oct 2021',
    stack: ['Apache Kafka', 'WebSockets', 'React', 'Redux'],
    achievements: [
      {
        result: 'Publication time cut from 30 minutes to under 5.',
        how: 'Optimized a pipeline processing 150K+ funding messages per hour, using Apache Kafka and async processing.',
      },
      {
        result: 'A liquidity dashboard for 200+ business analysts.',
        how: 'Built and launched it for regulatory intraday reporting, with live metrics (WebSockets, React/Redux) and automated Excel reports.',
      },
    ],
  },
  {
    company: 'JPMorgan Chase',
    role: 'Summer Software Intern',
    period: 'Jun 2018 - Sep 2018',
    stack: ['Java', 'Spring Boot', 'Angular'],
    achievements: [
      {
        result:
          'A dashboard and search engine for thousands of automated tests.',
        how: 'Built with Java Spring Boot and Angular.',
      },
    ],
  },
];

export const EDUCATION = [
  {
    school: 'University of Southampton',
    award: 'First Class Honours BEng, Software Engineering',
    period: 'Sep 2016 - May 2019',
    note: 'Focus on cybersecurity and safety-critical systems. Wrote a lexer and parser end to end for a toy SQL-like query language.',
  },
  {
    school: 'Sofia High School of Mathematics',
    award: 'IT focused class',
    period: 'Sep 2011 - May 2016',
  },
];

export const CERTIFICATIONS = [
  {
    name: 'Claude Certified Architect',
    date: 'Apr 2026',
    url: 'https://verify.skilljar.com/c/srmo8ajxsct2',
  },
  {
    name: 'Google Professional ML Engineer',
    date: 'Mar 2026',
    url: 'https://www.credly.com/badges/368ae43e-f886-4d99-9235-660b9d5d2765/linked_in_profile',
  },
  {
    name: 'Certified Kubernetes Application Developer',
    date: 'May 2023',
    url: 'https://www.credly.com/badges/6c5e8fdb-3671-4194-95f6-d7dfa8b70d08/linked_in_profile',
  },
  {
    name: 'Microsoft Azure AZ-204 Cloud Developer Associate',
    date: 'Apr 2023',
    url: 'https://www.credly.com/badges/bb59dbf9-72c8-4614-814e-04e8bdc8fc89?source=linked_in_profile',
  },
  {
    name: 'Microsoft Azure AZ-900 Azure Fundamentals',
    date: 'Sep 2020',
    url: 'https://www.youracclaim.com/badges/ea3e55cb-5f9d-4c1c-8ef7-d28c8281f5eb?source=linked_in_profile',
  },
  {
    name: 'Oracle Cloud Architect',
    date: 'Apr 2020',
    url: 'https://www.youracclaim.com/badges/5b76572c-312b-4428-a370-de3ffa891f2c',
  },
  {
    name: 'Unity GameDev Course',
    date: 'Feb 2016',
    url: 'https://softuni.bg/certificates/details/9171/c5d27b52',
  },
];

/** `core` is what I reach for first; `also` is what I have used and can pick back up. */
export const SKILLS: {
  area: string;
  core: string[];
  also: string;
  proof?: string;
}[] = [
  {
    area: 'Languages',
    core: ['Java', 'Python', 'SQL', 'TypeScript', 'Rust'],
    also: 'JavaScript, Go, Kotlin, Dart, C#, C++, Bash, Lua, Haskell',
  },
  {
    area: 'Backend & data',
    core: ['Spring Boot', 'Apache Kafka', 'PostgreSQL', 'BigQuery'],
    also: 'Flask, Node.js, REST, WebSockets, GraphQL, gRPC/Protobuf, Spark, Beam, IBM DB2, Neo4j',
  },
  {
    area: 'Cloud & delivery',
    core: ['Microsoft Azure', 'Google Cloud', 'Kubernetes', 'Docker'],
    proof: 'Certified: Azure AZ-204, Google Cloud ML Engineer, Kubernetes CKAD',
    also: 'AWS, Azure Purview, Vertex AI, Cloud Functions, S3, Terraform, Jenkins CI/CD',
  },
  {
    area: 'AI & frontend',
    core: ['RAG & LLMs', 'TensorFlow & Keras', 'React'],
    also: 'MLOps, deep learning, Angular, Tailwind CSS, Flutter, Dioxus',
  },
];
