import { db } from './index';
import { Job, Candidate, Application, Assessment, User, AssessmentSection, ApplicationStage } from '../types';
import { v4 as uuidv4 } from 'uuid';

const SAMPLE_TAGS = ['Frontend', 'Backend', 'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Full-Stack', 'Senior', 'Junior', 'Remote', 'Onsite'];
const SAMPLE_FIRST_NAMES = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Jessica', 'William', 'Ashley', 'James', 'Amanda', 'Christopher', 'Stephanie', 'Daniel', 'Jennifer', 'Matthew', 'Elizabeth', 'Anthony', 'Heather'];
const SAMPLE_LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin'];
const APPLICATION_STAGES: ApplicationStage[] = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected'];

// Generate sample job titles
const generateJobTitle = (): string => {
  const levels = ['Junior', 'Mid-level', 'Senior', 'Lead', 'Principal'];
  const roles = ['Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'Product Manager', 'UX Designer', 'Data Scientist'];
  
  return `${levels[Math.floor(Math.random() * levels.length)]} ${roles[Math.floor(Math.random() * roles.length)]}`;
};

// Generate slug from title
const generateSlug = (title: string): string => {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
};

// Generate random tags
const generateTags = (): string[] => {
  const numTags = Math.floor(Math.random() * 4) + 1;
  const shuffled = [...SAMPLE_TAGS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, numTags);
};

// Generate random name
const generateName = (): { first: string; last: string; full: string } => {
  const first = SAMPLE_FIRST_NAMES[Math.floor(Math.random() * SAMPLE_FIRST_NAMES.length)];
  const last = SAMPLE_LAST_NAMES[Math.floor(Math.random() * SAMPLE_LAST_NAMES.length)];
  return { first, last, full: `${first} ${last}` };
};

// Generate email from name
const generateEmail = (firstName: string, lastName: string): string => {
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'company.com'];
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domains[Math.floor(Math.random() * domains.length)]}`;
};

export const seedDatabase = async (): Promise<void> => {
  try {
    console.log('Seeding database...');
    
    // Clear existing data for fresh seed
    await db.transaction('rw', [
      db.jobs, 
      db.candidates, 
      db.applications, 
      db.assessments, 
      db.assessmentResponses, 
      db.timelineEvents, 
      db.users,
      db.interviews,
      db.interviewFeedback,
      db.timeSlots,
      db.interviewTemplates
    ], async () => {
      await db.jobs.clear();
      await db.candidates.clear();
      await db.applications.clear();
      await db.assessments.clear();
      await db.assessmentResponses.clear();
      await db.timelineEvents.clear();
      await db.users.clear();
      await db.interviews.clear();
      await db.interviewFeedback.clear();
      await db.timeSlots.clear();
      await db.interviewTemplates.clear();
    });

    console.log('Database cleared, starting fresh seed...');

    // Create users first
    const users: User[] = [
      {
        id: 'user-1',
        name: 'Alice Johnson',
        email: 'alice@talentflow.com',
        role: 'hr'
      },
      {
        id: 'user-2',
        name: 'Bob Smith',
        email: 'bob@talentflow.com',
        role: 'recruiter'
      },
      {
        id: 'user-3',
        name: 'Carol Williams',
        email: 'carol@talentflow.com',
        role: 'manager'
      }
    ];

    await db.users.bulkAdd(users);

    // Generate 25 jobs
    const jobs: Job[] = [];
    const usedSlugs = new Set<string>();

    for (let i = 0; i < 25; i++) {
      let title = generateJobTitle();
      let slug = generateSlug(title);
      
      // Ensure unique slug
      while (usedSlugs.has(slug)) {
        title = generateJobTitle();
        slug = generateSlug(title);
      }
      usedSlugs.add(slug);

      const job: Job = {
        id: uuidv4(),
        title,
        slug,
        status: Math.random() > 0.3 ? 'active' : 'archived', // 70% active, 30% archived
        tags: generateTags(),
        order: i,
        description: `We are looking for a talented ${title} to join our growing team. This is an excellent opportunity to work with cutting-edge technologies and make a significant impact.`,
        requirements: `• Bachelor's degree in Computer Science or related field\n• 3+ years of relevant experience\n• Strong problem-solving skills\n• Excellent communication abilities`,
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 90 days
        updatedAt: new Date()
      };

      jobs.push(job);
    }

    await db.jobs.bulkAdd(jobs);
    console.log(`Created ${jobs.length} jobs`);

    // Generate 500 candidates with applications
    const candidates: Candidate[] = [];
    const applications: Application[] = [];
    const usedEmails = new Set<string>();

    for (let i = 0; i < 500; i++) {
      const name = generateName();
      let email = generateEmail(name.first, name.last);
      
      // Ensure unique email
      let counter = 1;
      while (usedEmails.has(email)) {
        email = `${name.first.toLowerCase()}.${name.last.toLowerCase()}${counter}@${email.split('@')[1]}`;
        counter++;
      }
      usedEmails.add(email);

      const candidate: Candidate = {
        id: uuidv4(),
        name: name.full,
        email,
        phone: `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`,
        applications: [], // Will be populated separately
        notes: [],
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000), // Random date within last 60 days
        updatedAt: new Date()
      };

      candidates.push(candidate);

      // Create 1-3 applications per candidate
      const numApplications = Math.floor(Math.random() * 3) + 1;
      const availableJobs = [...jobs];
      
      for (let j = 0; j < numApplications && availableJobs.length > 0; j++) {
        const randomJobIndex = Math.floor(Math.random() * availableJobs.length);
        const randomJob = availableJobs.splice(randomJobIndex, 1)[0]; // Remove to avoid duplicates
        
        const application: Application = {
          id: uuidv4(),
          candidateId: candidate.id,
          jobId: randomJob.id,
          stage: APPLICATION_STAGES[Math.floor(Math.random() * APPLICATION_STAGES.length)],
          appliedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
          updatedAt: new Date()
        };

        applications.push(application);
      }
    }

    await db.candidates.bulkAdd(candidates);
    await db.applications.bulkAdd(applications);
    console.log(`Created ${candidates.length} candidates with ${applications.length} applications`);

    // Create sample assessments for some jobs
    const sampleAssessments: Assessment[] = [];
    const activeJobs = jobs.filter(job => job.status === 'active').slice(0, 5);

    for (const job of activeJobs) {
      const sections: AssessmentSection[] = [
        {
          id: uuidv4(),
          title: 'Technical Skills',
          description: 'Questions about your technical background',
          order: 0,
          questions: [
            {
              id: uuidv4(),
              type: 'single-choice',
              title: 'How many years of experience do you have in software development?',
              required: true,
              options: [
                { id: uuidv4(), value: '0-1', label: '0-1 years' },
                { id: uuidv4(), value: '2-3', label: '2-3 years' },
                { id: uuidv4(), value: '4-5', label: '4-5 years' },
                { id: uuidv4(), value: '5+', label: '5+ years' }
              ],
              order: 0
            },
            {
              id: uuidv4(),
              type: 'multi-choice',
              title: 'Which programming languages are you proficient in?',
              required: true,
              options: [
                { id: uuidv4(), value: 'javascript', label: 'JavaScript' },
                { id: uuidv4(), value: 'typescript', label: 'TypeScript' },
                { id: uuidv4(), value: 'python', label: 'Python' },
                { id: uuidv4(), value: 'java', label: 'Java' },
                { id: uuidv4(), value: 'csharp', label: 'C#' }
              ],
              order: 1
            },
            {
              id: uuidv4(),
              type: 'numeric',
              title: 'Rate your React skills (1-10)',
              required: true,
              validation: {
                minValue: 1,
                maxValue: 10
              },
              order: 2
            }
          ]
        },
        {
          id: uuidv4(),
          title: 'Personal Questions',
          description: 'Tell us about yourself',
          order: 1,
          questions: [
            {
              id: uuidv4(),
              type: 'long-text',
              title: 'Why are you interested in this position?',
              required: true,
              validation: {
                minLength: 50,
                maxLength: 500
              },
              order: 0
            },
            {
              id: uuidv4(),
              type: 'short-text',
              title: 'What is your preferred work location?',
              required: false,
              validation: {
                maxLength: 100
              },
              order: 1
            },
            {
              id: uuidv4(),
              type: 'file-upload',
              title: 'Upload your portfolio or relevant work samples',
              required: false,
              order: 2
            }
          ]
        }
      ];

      const assessment: Assessment = {
        id: uuidv4(),
        jobId: job.id,
        title: `${job.title} Assessment`,
        description: 'Please complete this assessment to help us understand your qualifications.',
        sections,
        isPublished: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      sampleAssessments.push(assessment);
    }

    await db.assessments.bulkAdd(sampleAssessments);
    console.log(`Created ${sampleAssessments.length} assessments`);

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

export const clearDatabase = async (): Promise<void> => {
  await db.delete();
  await db.open();
  console.log('Database cleared');
};
