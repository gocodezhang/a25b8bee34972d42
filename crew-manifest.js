// Brief your AI co-pilot with your vessel and crew details
const VESSEL_INFO = {
  neonCode: process.env.NEON_CODE || "YOUR_NEON_CODE_HERE",

  // Condensed summary — loaded into every prompt
  crewSummary: `
Pilot: Gaoyuan (Jay) Zhang | UC Berkeley B.A. Statistics & Economics
Current role: Software Engineer @ Clerk AI (Feb 2025–present)
Prior roles: Full Stack Engineer @ Thryv (2023–2025), Analytics Consultant @ IQVIA (2020–2023)
Core skills: Node.js/TypeScript, React, PostgreSQL, Redis, AWS, Kafka, Elasticsearch, Docker
Specialties: backend job orchestration, event-driven microservices, LLM/AI pipelines, RESTful APIs
Notable: built 50M-record/day CRM ingestion pipeline; U.S. Go Open 1st Place
  `.trim(),

  // Full resume — injected only when NEON requests detailed crew/background info
  crewManifest: `
Gaoyuan (Jay) Zhang
(310) 699-1319 | zhanggaoyuanecon@berkeley.edu | Santa Clara, CA
github.com/gocodezhang | www.linkedin.com/in/jay-zhang1995
TECHNICAL SKILLS
Programming Languages: Node.js, TypeScript/JavaScript, SQL, Java, Python, R, Matlab
Frameworks: NestJS, Express, React, Next.js, Tailwind, TypeORM, Sequelize, Spring Boot, Java Persistence API
Data & Infrastructure Tools: PostgreSQL, Redis, BullMQ, MySQL, Kafka, Elasticsearch, AWS, GCP
Development & Testing Tools: Git, GitHub Actions, Docker, Jest, Datadog

PROFESSIONAL EXPERIENCE
Clerk AI – An AI-powered business messaging platform                                                                          San Francisco, CA
Software Engineer                                                                                                                                      Feb 2025 – Present
Build multi-step backend job orchestration using Node.js and message queues to automate business onboarding 
Design PostgreSQL database schemas to power enterprise-scale phone number provisioning processes
Develop custom tools and design agentic workflows within pipeline system to enable RCS messaging in AI agent 
Architect a paginated backpressure contact ingestion pipeline for large-scale CRM integrations (Salesforce, Microsoft Graph), processing ~50M records daily with concurrency controls to prevent database overload
Craft guided registration and compliance flows in React, including dynamic form wizards to streamline onboarding
Thryv - A SaaS Platform offering business management software for SMB                                                      Milpitas, CA
Full Stack Engineer                                                                                                                                 Oct 2023 – Feb 2025
Develop scalable RESTful APIs using Node.js/TypeScript and Express to manage users’ reporting resources
Build event-driven microservices using AWS Lambda, S3 and CloudFront and provisioned these resources using AWS CloudFormation, reducing report thumbnails retrieval time by 80%
Implement authentication and role-based authorization middleware with Auth0 configuration for secure API access
Build responsive Web UIs using React and Tailwind to support cross-device and cross-browser compatibility 
Set up Datadog agents, configure logs pipeline and build metrics to monitor both client and server applications
IQVIA - Worked under an analytical consulting branch                                                                                  San Mateo, CA
Analytics Consultant                                                                                                                                Jan 2020 – Feb 2023
Performed statistical analyses in R including linear modeling and classification to quantify marketing promotions’ impact, resulting in identifying new growth opportunity for 10% of the client company’s targets
Led ETL pipelines development including scripting complex SQL for feeding data into sales team dashboards
Collaborated with stakeholders including GTM, IT, and Engineer to support data warehouse development
Delivered critical insights to senior leaderships and hosted weekly meetings for new product initiatives 

PERSONAL PROJECTS
Full Stack Engineer | Patient Transcript Clinical Trials Matcher                                                                             Dec 2025
analyzes transcripts and matches relevant clinical trials | github.com/gocodezhang/patient-transcript-clinicaltrials
Developed an LLM-powered medical data extraction pipeline using OpenAI, converting unstructured doctor-patient conversation transcripts into FHIR R4-compliant entities validated at runtime via Zod schemas
Crafted system prompts and output schemas to reliably extract patient demographics, diagnoses and medications
Engineered an intelligent clinical trial search system that maps extracted medical entities into Essie expression queries against the ClinicalTrials.gov API, with progressive search relaxation to maximize relevant results
Backend Engineer | Hyperlink Validation API                                                                                                         Sep 2024
An API service to verify if hyperlinks fit current passage’s context | github.com/gocodezhang/HyperlinkCheck
Built RESTful APIs using Python and FastAPI to validate if the hyperlink’s content fits the current context
Integrated two LLM models in Hugging Face for token classification and zero-shot classification tasks
Configured a virtual headful chrome browser using Selenium and parse hyperlink’s HTML using Beautiful Soup


EDUCATION
University of California, Berkeley | B.A. Statistics and Economics                                                                       Dec 2019
Relevant Coursework: The Structure and Interpretation of Computer Programs, Data Structures and Algorithms, Computer Architecture, Linear Modelling, Modern Statistical Predication and Machine Learning, Concepts of Statistics

CERTIFICATES & AWARDS
Awards: U.S. Go Open — 1st Place (the ancient strategy board game behind DeepMind's AlphaGo)
  `.trim(),
};

module.exports = VESSEL_INFO;
