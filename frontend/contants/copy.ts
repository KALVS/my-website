export const home = {
  tabs: {
    about: 'About me',
    fun: 'Fun stuff',
    name: 'Alex Holm',
    linkedIn: {
      text: 'LinkedIn',
      url: 'http://linkedin.com/in/alex-holm-4b10a4175'
    },
    github: {
      text: 'GitHub',
      url: 'http://github.com/KALVS'
    }
  },
  about: {
    name: 'Alex Holm',
    role: 'Senior Software Engineer',
    linkedIn: {
      text: 'LinkedIn',
      url: 'http://linkedin.com/in/alex-holm-4b10a4175'
    },
    github: {
      text: 'GitHub',
      url: 'http://github.com/KALVS'
    },
    intro: {
      name: 'Alex Holm',
      role: 'Senior Software Engineer'
    }
  },
  fun: {
    secretSanta: 'Secret Santa as a Service'
  },
  links: {
    summary: 'Professional Summary',
    cyberSecurity: 'Cyber Security',
    education: 'Education',
    extracurricular: 'Extracurricular',
    experience: 'Experience',
    technology: 'Technologies'
  },
  contact: {
    button: 'Email me',
    email: 'alexholmsoftware@gmail.com'
  },
  pictureAlt: 'A picture of Alex'
}

export const windowControls = {
  close: 'Close',
  minimize: 'Minimize',
  maximize: 'Maximize',
  restore: 'Restore',
  okay: 'OK'
}

// Window titles reuse the button labels from `home` so a window is always
// named the same as the button that opened it.
export const summary = {
  title: home.links.summary,
  paragraphs: [
    'Alex is a Senior Software Engineer with 7+ years of experience delivering software across consumer, enterprise, logistics and SaaS environments. He works across frontend and backend development, cloud services, technical design and production delivery.',
    'He is known for adapting quickly to unfamiliar environments, taking ownership of technical problems and helping teams move work forward. He is comfortable working independently, establishing implementation approaches, and collaborating with engineers, designers and stakeholders to deliver practical outcomes.',
    'He is interested in technical leadership that combines hands-on engineering, engineering guidance and delivery ownership.'
  ]
}

export const technology = {
  title: home.links.technology,
  columns: {
    name: 'Technology',
    where: 'Where used'
  },
  tabs: [
    {
      label: 'Languages and Frontend',
      rows: [
        { name: 'TypeScript', where: 'Australia Post, iNSPIRETEK, LitePages' },
        { name: 'JavaScript', where: 'Every role since 2019' },
        { name: 'Python', where: 'OpenCV projects, scripting for pwn.college' },
        { name: 'Java', where: 'Australia Post (Spring Boot), iNSPIRETEK backend' },
        { name: 'React', where: 'Australia Post: MyPost dashboard, Shiperoo' },
        { name: 'Next.js', where: 'Australia Post' },
        { name: 'Angular', where: 'Australia Post, iNSPIRETEK' },
        { name: 'Vue.js / Nuxt.js', where: 'LitePages, Pizza Roulette, this website' },
        { name: 'Ionic / Capacitor', where: 'iNSPIRETEK apps, Shiperoo handheld app' },
        { name: 'Material UI', where: 'iNSPIRETEK' },
        { name: 'HTML, CSS, SCSS', where: 'Every frontend role' }
      ]
    },
    {
      label: 'Backend and Cloud',
      rows: [
        { name: 'Node.js / Express', where: 'LitePages, Pizza Roulette' },
        { name: 'Spring Boot', where: 'Australia Post' },
        { name: 'REST APIs and microservices', where: 'Australia Post, iNSPIRETEK' },
        { name: 'Serverless (AWS Lambda)', where: 'Australia Post support automation, this website' },
        { name: 'AWS S3, EC2, ECS, SQS, KMS', where: 'Australia Post, including the AWS tenant migration' },
        { name: 'AWS RDS and FIS', where: 'Australia Post' },
        { name: 'AWS Fargate', where: 'iNSPIRETEK backend' }
      ]
    },
    {
      label: 'Practices and Tooling',
      rows: [
        { name: 'Cypress', where: 'Australia Post, day to day' },
        { name: 'Playwright', where: 'Australia Post: migrating tests from Cypress and Selenium' },
        { name: 'Selenium', where: 'Australia Post legacy tests' },
        { name: 'Jest, Vite, Postman', where: 'Australia Post' },
        { name: 'GitLab CI/CD', where: 'Australia Post' },
        { name: 'GitHub Actions', where: 'Personal projects, including this website' },
        { name: 'CircleCI', where: 'LitePages' },
        { name: 'Technical design and architecture', where: 'Shiperoo frontend, LitePages' },
        { name: 'Component libraries and micro-frontends', where: 'Australia Post' },
        { name: 'Accessibility (WCAG 2.2 AA)', where: 'Australia Post audits' },
        { name: 'Code reviews and mentoring', where: 'Australia Post, LitePages interns' },
        { name: 'Production incident management', where: 'Australia Post' },
        { name: 'Security engineering', where: 'AWS tenant migration, this website, pwn.college' }
      ]
    }
  ]
}

export const experience = {
  title: home.links.experience,
  techLabel: 'Tech:',
  projectsLabel: 'Projects:',
  content: [
    {
      heading: 'Australia Post',
      role: 'Software Engineer',
      duration: 'January 2023 – Present',
      text: "Alex works across Australia Post's digital engineering environment on customer-facing and internal platforms spanning consumer services, logistics, warehouse automation and financial services. He started in the MyPost Consumer team and has since worked across multiple teams and projects, adding engineering capacity, investigating technical problems and supporting delivery commitments.",
      groups: [
        {
          title: 'Selected contributions',
          items: [
            {
              label: 'Shiperoo – frontend technical leadership:',
              text: 'Led frontend delivery for Shiperoo, an online retail fulfilment business, taking a loosely defined business specification to production in three months, followed by three months of hypercare. Established the frontend architecture and chose the stack: React for the web app, because its popularity makes future maintainers easier to find, and Ionic Capacitor to compile the handheld app to an Android APK without native overhead. Worked closely with a backend-focused engineer on integration, deployment pipelines, production release and technical handover.'
            },
            {
              label: 'Cross-team engineering support:',
              text: 'Regularly embedded into unfamiliar teams and projects to provide hands-on engineering support, helping developers work through technical problems, settle on implementation approaches and unblock delivery.'
            },
            {
              label: 'AWS tenant migration:',
              text: 'Helped migrate five services between AWS tenants, supporting security compliance and infrastructure management.'
            },
            {
              label: 'Accessibility:',
              text: 'Championed WCAG 2.2 AA accessibility audits across several public assets: the product comparison tool, currency calculator, online customs declaration form, Post Office locator and the Victorian Working with Children Check.'
            },
            {
              label: 'Internal TypeScript utility library:',
              text: 'Designed and built a shared utility library to improve consistency and reduce duplication across frontend development.'
            },
            {
              label: 'Production support automation:',
              text: 'Built an AWS Lambda that automates unsubscribe notifications, a recurring production support task that used to take several minutes of manual effort each time.'
            },
            {
              label: 'Identity and customer experience:',
              text: 'Developed features for the Auth0 Universal Login experience, including analytics and error reporting, and contributed to the MyPost consumer dashboard uplift and the PO Box renewal and associate flows.'
            },
            {
              label: 'Technical guidance and mentoring:',
              text: 'Mentors colleagues across project teams, helping engineers solve problems and build confidence in their implementation decisions.'
            }
          ]
        }
      ],
      projects: 'MyPost Consumer, Shiperoo, Future Web, Out of Home, Services++, Post+, Western Union, MPC Dashboard, PO Box renewal'
    },
    {
      heading: 'iNSPIRETEK',
      role: 'Software Engineer',
      duration: 'January 2021 – December 2022',
      text: 'Alex helped build a sports analytics mobile application and its supporting data analytics platform, focusing mainly on frontend feature development.',
      groups: [
        {
          items: [
            { text: 'Developed and maintained features across responsive mobile applications and progressive web apps' },
            { text: 'Worked with product and engineering colleagues to turn requirements into working software' },
            { text: 'Built frontend features with Angular, Ionic, Capacitor and TypeScript, alongside a backend running on AWS Fargate and Java' }
          ]
        }
      ],
      tech: 'Angular, Ionic, Capacitor, TypeScript, AWS Fargate, Java'
    },
    {
      heading: 'LitePages',
      role: 'Technical Co-Founder',
      duration: 'June 2019 – January 2021',
      text: 'Alex co-founded and single-handedly built LitePages, a subscription-based lead generation and marketing platform for small businesses and tradespeople, taking it from initial concept through development, commercial launch and customer adoption.',
      groups: [
        {
          items: [
            { text: 'Sole developer, owning the technical direction, technology stack and application architecture' },
            { text: 'Owned frontend and backend development, infrastructure, deployment and ongoing maintenance' },
            { text: 'Launched it as a commercial subscription product and supported paying customers after launch' },
            { text: 'Mentored three university interns with practical development guidance and support' }
          ]
        }
      ],
      tech: 'Vue.js, Nuxt.js, TypeScript, Pug, AWS, CircleCI'
    },
    {
      heading: 'Pizza Roulette',
      role: 'Software Engineer and Streamer',
      duration: 'June 2019 – March 2020',
      text: 'Alex played a supportive role working at Pizza Roulette, working with Nuxt.js and Node.js to create an online game of chance where users could win a pizza in exchange for $2. During this time, Pizza Roulette would live stream games while Alex would stream games such as RuneScape and Sims.'
    },
    {
      heading: 'StartMIT',
      role: 'Participant',
      duration: 'January 2020',
      text: 'StartMIT is a two-and-a-half week course where students hear from leaders in innovation, participate in activities to refine their projects, and attend events with alumni and other leaders in the MIT entrepreneurial ecosystem.'
    }
  ]
}

export const education = {
  title: home.links.education,
  content: [
    {
      heading: 'Bachelor of Information Technology (Computer Science), Queensland University of Technology',
      duration: 'February 2017 – November 2020',
      text: 'During his time at QUT, Alex immersed himself in the Computer Science & Entrepreneurship ecosystems. This exposed him to running student clubs, working with startups and taking part in university programs, including the two hackathons below.'
    },
    {
      heading: 'Disrupting Law Hackathon (2018)',
      text: 'A hackathon pairing IT and law students to solve a problem in the legal industry with technology.'
    },
    {
      heading: 'Maurice Blackburn Hackathon (2018)',
      text: 'Alex and his team designed a tool that improved access to justice for unfair dismissal claims.'
    }
  ]
}

export const cyberSecurity = {
  title: home.links.cyberSecurity,
  content: [
    {
      heading: 'Hands-on hacking',
      text: 'Cyber security has interested Alex since he helped found the QUT White Hats club, and he keeps building on it in his own time by working through the hands-on hacking challenges on pwn.college.',
      link: {
        text: "View Alex's pwn.college profile",
        url: 'https://pwn.college/hacker/241086'
      }
    },
    {
      heading: 'AI security patching harness (December 2026)',
      text: 'Alex set up an AI harness that keeps this website patched. Dependabot proposes grouped updates every week, and CodeQL, gitleaks and a dependency review block risky changes. A build check fails if a secret ever ends up in the site bundle. Each month a scheduled Claude Code job audits the dependencies, applies safe fixes, checks that lint and build still pass, and opens a draft pull request. It runs with read-only access and no production credentials, and nothing merges without his review.'
    }
  ]
}

export const extracurricular = {
  title: home.links.extracurricular,
  content: [
    {
      heading: 'QUT Code Network – Vice President (2019)',
      text: "Code Network is QUT's premier software development student club. As Vice President in 2019, Alex organised and moderated the weekly guest lectures, which regularly drew around 100 attendees, and was instrumental in planning and running the 2019 Winter Hackathon."
    },
    {
      heading: 'QUT White Hats – Co-Founder and General Committee (2018)',
      text: "White Hats is QUT's cyber security student club. Alex helped found it in late 2018 and sat on its general committee. Its weekly presentations from industry experts and student researchers regularly drew around 100 guests."
    }
  ]
}

export const stripe = {
  submitButton: 'Pay Now',
  payingButton: 'Paying...',
  paymentFailed: 'The payment did not go through. Check your card details and try again.'
}

export const secretSanta = {
  titleBarText: home.fun.secretSanta,
  tagline: 'Secret Santa as a Service',
  stepLabel: 'Step',
  stepOf: 'of',
  buttons: {
    back: 'Back',
    next: 'Next',
    preparing: 'Preparing...',
    cancel: 'Cancel',
    retry: 'Try sending again',
    startAnother: 'Start another draw',
    close: 'Close'
  },
  steps: {
    elves: {
      instruction: 'Who is joining the gift exchange?',
      hint: 'Add every elf taking part. You need at least 3, and each gets a text with who they are buying for.',
      empty: 'No elves yet. Add the first one below.',
      count: 'elves',
      nameLabel: 'Name',
      numberLabel: 'Mobile number',
      numberPlaceholder: '0412 345 678',
      addButton: 'Add elf',
      removeButton: 'Remove',
      invalidName: 'Enter a name.',
      invalidPhone: 'Enter an Australian mobile number, e.g. 0412 345 678.',
      duplicateName:
        'That name is already on the list. Add a surname or initial so people can tell them apart.',
      duplicateNumber: 'That number is already on the list.',
      tooMany: 'SecretSantaaaS supports up to 50 elves.'
    },
    details: {
      instruction: 'Add the party details',
      hint: 'All optional. Anything you add goes into every elf\'s text message.',
      groupLabel: 'Group name',
      groupPlaceholder: 'e.g. Holm family Christmas',
      budgetLabel: 'Gift budget',
      budgetPlaceholder: '30',
      invalidBudget: 'Enter whole dollars, e.g. 30.',
      dateLabel: 'Gift exchange date'
    },
    review: {
      instruction: 'Check everything and pay',
      hint: '$1 AUD per elf, paid once by the organiser. The draw happens after payment, so nobody (not even you) sees who has whom.',
      elves: 'Elves',
      details: 'Party details',
      none: 'None',
      budget: 'budget',
      total: 'Total',
      pay: 'Pay'
    },
    dispatch: {
      instruction: 'Dispatching digital reindeer',
      hint: 'Every elf is being sent their assignment by SMS.',
      sceneLabel: 'A reindeer team pulling a sleigh across the night sky',
      progressLabel: 'Sending text messages',
      sending: {
        title: 'Reindeer in flight...',
        text: 'Hold tight while every elf gets their text.'
      },
      sent: {
        title: 'Sleigh dispatched!',
        text: 'Every elf has been sent their assignment. Happy gifting!'
      },
      partial: {
        title: 'Most of the sleigh landed',
        text: "These elves' texts couldn't be delivered, so they don't know who they're buying for. Check their numbers and run a new draw if needed:"
      },
      failed: {
        title: 'The reindeer got lost',
        text: 'Something went wrong sending the text messages. Nothing more can be sent for this payment, so get in touch if your elves did not hear back.'
      },
      failedRetry: {
        title: 'The reindeer could not take off',
        text: 'No text messages were sent, and your payment has not been used. Press Try sending again.'
      }
    }
  },
  errors: {
    paymentSetup: 'Oh no! We could not start the payment. Please try again.'
  }
}

export const alert = {
  title: 'Alert',
  closeAriaLabel: 'Close',
  okay: 'Okay'
}
