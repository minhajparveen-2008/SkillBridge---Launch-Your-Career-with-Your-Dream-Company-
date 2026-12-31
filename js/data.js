/**
 * SkillBridge - Company & Skills Data
 *
 * Preserved directly from the original SBcode.txt source.
 * These are sample demonstration profiles for SkillBridge's skill-matching,
 * assessment, mock interview, and learning roadmap modules.
 */

window.SKILLBRIDGE_DATA = {
    companies: {
        abc: {
            id: "abc",
            name: "ABC Company",
            focusArea: "AI & Cloud Solutions",
            icon: "fa-laptop-code",
            description: "A leading tech giant specializing in AI and cloud solutions. Known for innovative products and competitive work environment.",
            requiredSkills: [
                "python",
                "machine learning",
                "data structures",
                "cloud computing",
                "problem solving"
            ],
            testQuestions: [
                {
                    question: "Which algorithm is most efficient for sorting a large dataset with random distribution?",
                    options: ["Bubble Sort", "Quick Sort", "Selection Sort", "Insertion Sort"],
                    correctAnswer: 1,
                    topic: "Algorithms & Data Structures"
                },
                {
                    question: "In machine learning, what does the term 'overfitting' refer to?",
                    options: [
                        "A model that performs well on training data but poorly on unseen data",
                        "A model that performs poorly on both training and test data",
                        "A model that takes too long to train",
                        "A model with too few parameters"
                    ],
                    correctAnswer: 0,
                    topic: "Machine Learning Fundamentals"
                },
                {
                    question: "What is the time complexity of accessing an element in a hash table?",
                    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
                    correctAnswer: 0,
                    topic: "Data Structures & Complexity"
                }
            ],
            interviewQuestions: [
                {
                    question: "Tell me about a time when you had to solve a complex technical problem. What was your approach?",
                    options: [
                        "I broke it down into smaller parts and tackled each systematically",
                        "I researched online and implemented the first solution I found",
                        "I asked my manager to solve it for me",
                        "I avoided the problem and worked on something else"
                    ],
                    correctAnswer: 0,
                    guidance: "Highlight structured problem decomposition, trade-off analysis, and measurable outcomes."
                },
                {
                    question: "How do you stay updated with the latest technologies in AI and machine learning?",
                    options: [
                        "Regularly read research papers, attend conferences, and work on personal projects",
                        "I rely on what I learned in college",
                        "I don't stay updated",
                        "I only learn when my job requires it"
                    ],
                    correctAnswer: 0,
                    guidance: "Demonstrate continuous, hands-on learning through papers, community events, and real projects."
                },
                {
                    question: "Describe your experience with cloud computing platforms.",
                    options: [
                        "Hands-on experience with AWS/Azure/GCP, deployed multiple projects",
                        "I've heard about them but haven't used them",
                        "I only know the theory",
                        "I've taken an online course but no practical experience"
                    ],
                    correctAnswer: 0,
                    guidance: "Emphasize practical deployments, cost/reliability awareness, and cloud-native services."
                }
            ],
            roadmap: [
                {
                    title: "Foundation Phase (Month 1-2)",
                    duration: "2 Months",
                    description: "Master Python programming and basic data structures. Complete at least 50 coding problems on platforms like LeetCode.",
                    skills: ["python", "data structures", "problem solving"]
                },
                {
                    title: "Machine Learning Basics (Month 3-4)",
                    duration: "2 Months",
                    description: "Learn ML fundamentals - regression, classification, clustering. Implement projects using scikit-learn.",
                    skills: ["machine learning", "python"]
                },
                {
                    title: "Advanced ML & Cloud (Month 5-6)",
                    duration: "2 Months",
                    description: "Study deep learning with TensorFlow/PyTorch. Get certified in AWS or Azure cloud fundamentals.",
                    skills: ["machine learning", "cloud computing"]
                },
                {
                    title: "Project Portfolio (Month 7-8)",
                    duration: "2 Months",
                    description: "Build 2-3 substantial projects that solve real-world problems using ML and cloud technologies.",
                    skills: ["machine learning", "cloud computing", "python"]
                },
                {
                    title: "Interview Preparation (Month 9-10)",
                    duration: "2 Months",
                    description: "Practice system design questions, mock interviews, and review company-specific interview patterns.",
                    skills: ["problem solving", "data structures"]
                }
            ]
        },
        xyz: {
            id: "xyz",
            name: "XYZ Company",
            focusArea: "E-Commerce & FinTech",
            icon: "fa-shopping-cart",
            description: "A global e-commerce and fintech leader. Focuses on scalable systems, data analytics, and user experience.",
            requiredSkills: [
                "javascript",
                "react",
                "node.js",
                "database design",
                "system design"
            ],
            testQuestions: [
                {
                    question: "In React, what is the purpose of the useEffect hook?",
                    options: [
                        "To handle side effects in functional components",
                        "To create state variables",
                        "To optimize performance",
                        "To handle routing"
                    ],
                    correctAnswer: 0,
                    topic: "React Fundamentals"
                },
                {
                    question: "What is the purpose of indexing in databases?",
                    options: [
                        "To speed up data retrieval",
                        "To reduce storage space",
                        "To encrypt data",
                        "To backup data"
                    ],
                    correctAnswer: 0,
                    topic: "Database Design"
                },
                {
                    question: "Which design pattern is commonly used in Node.js for handling asynchronous operations?",
                    options: ["Observer Pattern", "Singleton Pattern", "Callback Pattern", "Factory Pattern"],
                    correctAnswer: 2,
                    topic: "Node.js & Async Patterns"
                }
            ],
            interviewQuestions: [
                {
                    question: "How would you optimize a slow-performing web application?",
                    options: [
                        "Profile the app, identify bottlenecks, optimize database queries, implement caching",
                        "Add more servers without investigation",
                        "Ask users to be patient",
                        "Redesign the entire application from scratch"
                    ],
                    correctAnswer: 0,
                    guidance: "Always measure first with profiling tools before choosing targeted optimizations like indexing or caching."
                },
                {
                    question: "Describe your experience with microservices architecture.",
                    options: [
                        "Designed and implemented microservices with proper communication patterns and fault tolerance",
                        "I've only worked with monolithic applications",
                        "I know the theory but haven't implemented it",
                        "I think microservices are overcomplicated"
                    ],
                    correctAnswer: 0,
                    guidance: "Discuss service boundaries, resilience patterns, API contracts, and observability."
                },
                {
                    question: "How do you ensure code quality in a large team?",
                    options: [
                        "Code reviews, testing, coding standards, and CI/CD pipelines",
                        "I trust everyone writes good code",
                        "I don't worry about code quality",
                        "I fix issues when they come up"
                    ],
                    correctAnswer: 0,
                    guidance: "Combine automated quality gates (tests, linting, CI) with collaborative code reviews."
                }
            ],
            roadmap: [
                {
                    title: "JavaScript Mastery (Month 1-2)",
                    duration: "2 Months",
                    description: "Deep dive into modern JavaScript (ES6+), asynchronous programming, and DOM manipulation.",
                    skills: ["javascript"]
                },
                {
                    title: "Frontend Framework (Month 3-4)",
                    duration: "2 Months",
                    description: "Master React.js including hooks, state management (Redux), and modern frontend practices.",
                    skills: ["react", "javascript"]
                },
                {
                    title: "Backend Development (Month 5-6)",
                    duration: "2 Months",
                    description: "Learn Node.js, Express.js, and database design with SQL and NoSQL databases.",
                    skills: ["node.js", "database design"]
                },
                {
                    title: "System Design (Month 7-8)",
                    duration: "2 Months",
                    description: "Study scalable system architecture, microservices, caching strategies, and API design.",
                    skills: ["system design", "database design"]
                },
                {
                    title: "Full-Stack Projects (Month 9-10)",
                    duration: "2 Months",
                    description: "Build 2-3 full-stack applications with React frontend and Node.js backend deployed to cloud.",
                    skills: ["react", "node.js", "javascript", "system design"]
                }
            ]
        },
        mp: {
            id: "mp",
            name: "MP Company",
            focusArea: "Financial Services & FinTech",
            icon: "fa-chart-line",
            description: "A leading financial services company specializing in investment banking and financial technology.",
            requiredSkills: [
                "java",
                "spring boot",
                "sql",
                "financial modeling",
                "data analysis"
            ],
            testQuestions: [
                {
                    question: "In Java, what is the difference between ArrayList and LinkedList?",
                    options: [
                        "ArrayList has O(1) access time, LinkedList has O(1) insert/delete at ends",
                        "They are exactly the same",
                        "LinkedList is always faster",
                        "ArrayList uses more memory"
                    ],
                    correctAnswer: 0,
                    topic: "Java Collections"
                },
                {
                    question: "What is the purpose of the Spring Framework's Dependency Injection?",
                    options: [
                        "To promote loose coupling and easier testing",
                        "To make code run faster",
                        "To reduce code size",
                        "To improve security"
                    ],
                    correctAnswer: 0,
                    topic: "Spring Boot Architecture"
                },
                {
                    question: "Which SQL command is used to modify existing data in a table?",
                    options: ["UPDATE", "MODIFY", "CHANGE", "ALTER"],
                    correctAnswer: 0,
                    topic: "SQL Fundamentals"
                }
            ],
            interviewQuestions: [
                {
                    question: "How would you design a system for real-time stock trading?",
                    options: [
                        "Low-latency architecture, message queues, in-memory databases, and fault tolerance",
                        "A simple web application with a database",
                        "I would use Excel spreadsheets",
                        "I'm not sure"
                    ],
                    correctAnswer: 0,
                    guidance: "Focus on latency budgets, event-driven throughput, redundancy, and strict consistency."
                },
                {
                    question: "Explain the concept of risk management in financial applications.",
                    options: [
                        "Identifying, assessing, and prioritizing risks with mitigation strategies",
                        "Avoiding all risks completely",
                        "Ignoring risks until they happen",
                        "Only focusing on financial risks"
                    ],
                    correctAnswer: 0,
                    guidance: "Cover operational, security, and financial risks along with clear controls and mitigation plans."
                },
                {
                    question: "How do you ensure data accuracy in financial reporting systems?",
                    options: [
                        "Data validation, reconciliation processes, audit trails, and automated checks",
                        "Manual checking by employees",
                        "Trusting the source systems",
                        "Only checking at month-end"
                    ],
                    correctAnswer: 0,
                    guidance: "Emphasize automated reconciliation, immutable audit logs, and strict input validation."
                }
            ],
            roadmap: [
                {
                    title: "Java & Spring Boot (Month 1-2)",
                    duration: "2 Months",
                    description: "Master Java 11+ features and Spring Boot for enterprise application development.",
                    skills: ["java", "spring boot"]
                },
                {
                    title: "Database & Financial Systems (Month 3-4)",
                    duration: "2 Months",
                    description: "Learn advanced SQL, database design, and basic financial modeling concepts.",
                    skills: ["sql", "financial modeling", "data analysis"]
                },
                {
                    title: "System Architecture (Month 5-6)",
                    duration: "2 Months",
                    description: "Study financial system architecture, message brokers, and transaction processing.",
                    skills: ["spring boot", "java", "sql"]
                },
                {
                    title: "Security & Compliance (Month 7-8)",
                    duration: "2 Months",
                    description: "Learn about financial security standards, compliance requirements, and audit processes.",
                    skills: ["financial modeling", "data analysis"]
                },
                {
                    title: "Real Projects (Month 9-10)",
                    duration: "2 Months",
                    description: "Build financial applications with proper security, reporting, and compliance features.",
                    skills: ["java", "spring boot", "sql", "data analysis"]
                }
            ]
        }
    },

    suggestedSkills: [
        "Python",
        "JavaScript",
        "React",
        "Node.js",
        "SQL",
        "Machine Learning",
        "Data Structures",
        "Cloud Computing",
        "Problem Solving",
        "Database Design",
        "System Design",
        "HTML/CSS",
        "Git",
        "Docker",
        "Kubernetes",
        "AWS",
        "Azure",
        "REST API",
        "GraphQL",
        "Java",
        "Spring Boot",
        "Financial Modeling",
        "Data Analysis"
    ],

    achievementCatalog: [
        {
            id: "welcome",
            title: "First Step",
            description: "Created your SkillBridge profile and signed in",
            icon: "fa-rocket"
        },
        {
            id: "skills_added",
            title: "Skill Builder",
            description: "Added 5 or more technical skills to your profile",
            icon: "fa-code"
        },
        {
            id: "compatibility_checked",
            title: "Gap Explorer",
            description: "Completed a company compatibility check",
            icon: "fa-compass"
        },
        {
            id: "passed_abc",
            title: "Passed ABC Company Test",
            description: "Passed the skill assessment for ABC Company",
            icon: "fa-award"
        },
        {
            id: "passed_xyz",
            title: "Passed XYZ Company Test",
            description: "Passed the skill assessment for XYZ Company",
            icon: "fa-award"
        },
        {
            id: "passed_mp",
            title: "Passed MP Company Test",
            description: "Passed the skill assessment for MP Company",
            icon: "fa-award"
        },
        {
            id: "selected_abc",
            title: "Selected at ABC Company",
            description: "Cleared the mock interview for ABC Company",
            icon: "fa-trophy"
        },
        {
            id: "selected_xyz",
            title: "Selected at XYZ Company",
            description: "Cleared the mock interview for XYZ Company",
            icon: "fa-trophy"
        },
        {
            id: "selected_mp",
            title: "Selected at MP Company",
            description: "Cleared the mock interview for MP Company",
            icon: "fa-trophy"
        },
        {
            id: "roadmap_progress",
            title: "Committed Learner",
            description: "Completed a milestone in any personalized roadmap",
            icon: "fa-road"
        }
    ]
};
