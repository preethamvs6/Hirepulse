/**
 * Job Portal API Client (api.js)
 * Interacts with http://localhost:8080/api endpoints when Spring Boot server is active,
 * with automatic fallback to local mock data for standalone preview.
 */

const API_BASE_URL = 'http://localhost:8080/api';

// In-Memory Mock Database for offline/standalone mode
const MOCK_DATA = {
  jobs: [
    {
      id: 1,
      title: "Senior Backend Java Engineer",
      company: "TechCorp Global",
      employerId: 1,
      location: "New York, NY",
      jobType: "FULL_TIME",
      experienceLevel: "THREE_TO_FIVE_YEARS",
      salaryMin: 120000,
      salaryMax: 160000,
      postedDate: new Date(Date.now() - 3 * 86400000).toISOString(),
      description: "We are seeking an experienced Senior Backend Java Engineer to build high-throughput microservices using Spring Boot, Spring Security, and MySQL. You will lead architectural discussions, optimize database queries, and ensure 99.99% uptime for enterprise clients.",
      requirements: "• 5+ years of software engineering experience with Java & Spring Framework\n• Expertise in Spring Data JPA, Hibernate, and MySQL optimization\n• Solid understanding of RESTful API design, OAuth2, and JWT authentication\n• Familiarity with Docker, Kubernetes, and AWS cloud deployment",
      companyProfile: {
        companyName: "TechCorp Global",
        description: "Leading enterprise software and cloud transformation partner serving Fortune 500 clients.",
        website: "https://techcorp.example.com",
        location: "New York, NY"
      }
    },
    {
      id: 2,
      title: "Frontend React & UI Engineer",
      company: "TechCorp Global",
      employerId: 1,
      location: "Remote",
      jobType: "REMOTE",
      experienceLevel: "ONE_TO_THREE_YEARS",
      salaryMin: 85000,
      salaryMax: 115000,
      postedDate: new Date(Date.now() - 1 * 86400000).toISOString(),
      description: "Join our frontend design systems team to craft ultra-responsive, accessible, and delightful web interfaces. You will collaborate closely with UI designers and backend engineers to deliver modern web products.",
      requirements: "• 2+ years of frontend experience with HTML5, CSS3, JavaScript (ES6+)\n• Proficiency in React.js, Next.js, and CSS Grid/Flexbox layouts\n• Strong grasp of web performance optimization and accessibility (WCAG 2.1)\n• Experience consuming RESTful APIs and managing client-side state",
      companyProfile: {
        companyName: "TechCorp Global",
        description: "Leading enterprise software and cloud transformation partner serving Fortune 500 clients.",
        website: "https://techcorp.example.com",
        location: "New York, NY"
      }
    },
    {
      id: 3,
      title: "Machine Learning & AI Research Intern",
      company: "Innovate AI Labs",
      employerId: 2,
      location: "San Francisco, CA",
      jobType: "INTERNSHIP",
      experienceLevel: "FRESHER",
      salaryMin: 40000,
      salaryMax: 55000,
      postedDate: new Date(Date.now() - 5 * 86400000).toISOString(),
      description: "Innovate AI Labs is offering a hands-on summer internship for computer science students passionate about Large Language Models, PyTorch, and NLP algorithms.",
      requirements: "• Pursuing BS/MS/PhD in Computer Science, Data Science, or AI\n• Strong programming proficiency in Python, NumPy, Pandas, PyTorch\n• Fundamental understanding of neural networks, transformers, and data cleaning\n• Excellent problem-solving capabilities and eagerness to learn",
      companyProfile: {
        companyName: "Innovate AI Labs",
        description: "Pioneering next-generation machine learning models for autonomous data analysis.",
        website: "https://innovate.ai.example.com",
        location: "San Francisco, CA"
      }
    },
    {
      id: 4,
      title: "DevOps & Cloud Security Specialist",
      company: "CyberShield Security",
      employerId: 3,
      location: "Austin, TX",
      jobType: "FULL_TIME",
      experienceLevel: "THREE_TO_FIVE_YEARS",
      salaryMin: 130000,
      salaryMax: 175000,
      postedDate: new Date(Date.now() - 2 * 86400000).toISOString(),
      description: "CyberShield is hiring a DevOps engineer to design zero-trust cloud infrastructure, automate deployment pipelines using Terraform, and monitor cluster security.",
      requirements: "• Hands-on AWS/GCP cloud administration experience\n• Proficiency with Kubernetes, Helm, Terraform, and GitHub Actions\n• Knowledge of container security scanning, IAM policies, and VPC networking",
      companyProfile: {
        companyName: "CyberShield Security",
        description: "Cybersecurity infrastructure solutions for fintech and healthcare enterprises.",
        website: "https://cybershield.example.com",
        location: "Austin, TX"
      }
    },
    {
      id: 5,
      title: "Junior Full-Stack Web Developer",
      company: "Innovate AI Labs",
      employerId: 2,
      location: "Remote",
      jobType: "REMOTE",
      experienceLevel: "FRESHER",
      salaryMin: 65000,
      salaryMax: 85000,
      postedDate: new Date(Date.now() - 4 * 86400000).toISOString(),
      description: "Looking for an energetic junior full-stack developer to help build internal analytics tools, user portals, and automated report generators.",
      requirements: "• Bachelor's degree in CS or software engineering bootcamp graduate\n• Knowledge of JavaScript/Node.js, HTML/CSS, and SQL databases\n• Willingness to learn Spring Boot and modern frontend frameworks",
      companyProfile: {
        companyName: "Innovate AI Labs",
        description: "Pioneering next-generation machine learning models for autonomous data analysis.",
        website: "https://innovate.ai.example.com",
        location: "San Francisco, CA"
      }
    }
  ],
  applications: [
    {
      id: 101,
      jobId: 1,
      jobTitle: "Senior Backend Java Engineer",
      company: "TechCorp Global",
      candidateId: 10,
      candidateName: "Alice Candidate",
      candidateEmail: "candidate@dev.com",
      resumeUrl: "/uploads/alice_resume.pdf",
      coverNote: "I have 5 years of experience building Spring Boot microservices and would love to contribute to TechCorp Global.",
      status: "APPLIED",
      appliedDate: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      id: 102,
      jobId: 2,
      jobTitle: "Frontend React & UI Engineer",
      company: "TechCorp Global",
      candidateId: 11,
      candidateName: "David Miller",
      candidateEmail: "david.m@example.com",
      resumeUrl: "/uploads/david_resume.pdf",
      coverNote: "Passionate UI developer with expertise in accessibility and component libraries.",
      status: "SHORTLISTED",
      appliedDate: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    {
      id: 103,
      jobId: 3,
      jobTitle: "Machine Learning & AI Research Intern",
      company: "Innovate AI Labs",
      candidateId: 12,
      candidateName: "Sophia Chen",
      candidateEmail: "sophia.chen@university.edu",
      resumeUrl: "/uploads/sophia_resume.pdf",
      coverNote: "MS CS student specializing in PyTorch and LLMs.",
      status: "HIRED",
      appliedDate: new Date(Date.now() - 6 * 86400000).toISOString()
    },
    {
      id: 104,
      jobId: 1,
      jobTitle: "Senior Backend Java Engineer",
      company: "TechCorp Global",
      candidateId: 13,
      candidateName: "Marcus Vance",
      candidateEmail: "marcus.v@example.com",
      resumeUrl: "/uploads/marcus_resume.pdf",
      coverNote: "Solid Java background in legacy modernization.",
      status: "REJECTED",
      appliedDate: new Date(Date.now() - 4 * 86400000).toISOString()
    }
  ]
};

// Helper: Check if backend server is responsive
async function checkBackendAvailable() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch(`${API_BASE_URL}/jobs?size=1`, { signal: controller.signal });
    clearTimeout(timeoutId);
    return res.ok;
  } catch (e) {
    return false;
  }
}

// Global API Object
window.JobPortalApi = {

  // Auth token store
  getToken() {
    return localStorage.getItem('jwt_token') || null;
  },

  setToken(token) {
    if (token) {
      localStorage.setItem('jwt_token', token);
    } else {
      localStorage.removeItem('jwt_token');
    }
  },

  // 1. Fetch Jobs with filtering, search, pagination
  async getJobs(params = {}) {
    const isOnline = await checkBackendAvailable();
    if (isOnline) {
      try {
        const query = new URLSearchParams();
        if (params.keyword) query.append('keyword', params.keyword);
        if (params.location) query.append('location', params.location);
        if (params.jobType && params.jobType !== 'ALL') query.append('jobType', params.jobType);
        if (params.experienceLevel && params.experienceLevel !== 'ALL') query.append('experienceLevel', params.experienceLevel);
        query.append('page', params.page || 0);
        query.append('size', params.size || 12);

        const response = await fetch(`${API_BASE_URL}/jobs?${query.toString()}`);
        if (response.ok) {
          const data = await response.json();
          // Normalize content
          return {
            content: data.content.map(j => ({
              id: j.id,
              title: j.title,
              company: j.companyProfile ? j.companyProfile.companyName : j.employerName || "Tech Corp",
              location: j.location,
              jobType: j.jobType,
              experienceLevel: j.experienceLevel,
              salaryMin: j.salaryMin,
              salaryMax: j.salaryMax,
              postedDate: j.postedDate,
              description: j.description,
              requirements: j.requirements,
              companyProfile: j.companyProfile
            })),
            totalPages: data.totalPages,
            totalElements: data.totalElements
          };
        }
      } catch (err) {
        console.warn('Backend fetch failed, falling back to mock data:', err);
      }
    }

    // Fallback Mock Filtering
    let results = [...MOCK_DATA.jobs];

    if (params.keyword) {
      const kw = params.keyword.toLowerCase();
      results = results.filter(j =>
        j.title.toLowerCase().includes(kw) ||
        j.description.toLowerCase().includes(kw) ||
        j.company.toLowerCase().includes(kw) ||
        (j.requirements && j.requirements.toLowerCase().includes(kw))
      );
    }

    if (params.location && params.location !== 'ALL') {
      results = results.filter(j => j.location.toLowerCase().includes(params.location.toLowerCase()));
    }

    if (params.jobType && params.jobType !== 'ALL') {
      results = results.filter(j => j.jobType === params.jobType);
    }

    if (params.experienceLevel && params.experienceLevel !== 'ALL') {
      results = results.filter(j => j.experienceLevel === params.experienceLevel);
    }

    return {
      content: results,
      totalPages: 1,
      totalElements: results.length
    };
  },

  // 2. Get Single Job Details
  async getJobById(id) {
    const isOnline = await checkBackendAvailable();
    if (isOnline) {
      try {
        const response = await fetch(`${API_BASE_URL}/jobs/${id}`);
        if (response.ok) {
          const j = await response.json();
          return {
            id: j.id,
            title: j.title,
            company: j.companyProfile ? j.companyProfile.companyName : j.employerName || "Tech Corp",
            location: j.location,
            jobType: j.jobType,
            experienceLevel: j.experienceLevel,
            salaryMin: j.salaryMin,
            salaryMax: j.salaryMax,
            postedDate: j.postedDate,
            description: j.description,
            requirements: j.requirements,
            companyProfile: j.companyProfile
          };
        }
      } catch (e) {
        console.warn('Backend job lookup failed, falling back:', e);
      }
    }

    return MOCK_DATA.jobs.find(j => j.id == id) || MOCK_DATA.jobs[0];
  },

  // 3. Submit Job Application (Multipart file upload)
  async applyToJob(jobId, formData) {
    const isOnline = await checkBackendAvailable();
    const token = this.getToken();

    if (isOnline && token) {
      try {
        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/apply`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (e) {
        console.warn('Backend apply failed, using mock:', e);
      }
    }

    // Mock application submission logic
    const targetJob = MOCK_DATA.jobs.find(j => j.id == jobId) || MOCK_DATA.jobs[0];
    const resumeFile = formData.get('resume');
    const coverNote = formData.get('coverNote');

    const newApp = {
      id: Date.now(),
      jobId: targetJob.id,
      jobTitle: targetJob.title,
      company: targetJob.company,
      candidateId: 99,
      candidateName: "You (Candidate)",
      candidateEmail: "you@candidate.com",
      resumeUrl: resumeFile ? `/uploads/${resumeFile.name}` : "/uploads/my_resume.pdf",
      coverNote: coverNote || "",
      status: "APPLIED",
      appliedDate: new Date().toISOString()
    };

    MOCK_DATA.applications.unshift(newApp);
    return newApp;
  },

  // 4. Get Candidate Applications
  async getMyApplications() {
    const isOnline = await checkBackendAvailable();
    const token = this.getToken();

    if (isOnline && token) {
      try {
        const response = await fetch(`${API_BASE_URL}/applications/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          return data.content || [];
        }
      } catch (e) {
        console.warn('Backend applications fetch failed:', e);
      }
    }

    return MOCK_DATA.applications;
  },

  // 5. Update Application Status (Employer Kanban)
  async updateApplicationStatus(applicationId, newStatus) {
    const isOnline = await checkBackendAvailable();
    const token = this.getToken();

    if (isOnline && token) {
      try {
        const response = await fetch(`${API_BASE_URL}/applications/${applicationId}/status`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        });
        if (response.ok) {
          return await response.json();
        }
      } catch (e) {
        console.warn('Backend status update failed:', e);
      }
    }

    // Fallback Mock Update
    const app = MOCK_DATA.applications.find(a => a.id == applicationId);
    if (app) {
      app.status = newStatus;
      return app;
    }
    throw new Error('Application not found');
  },

  // 6. Login authentication helper
  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (response.ok) {
        const data = await response.json();
        this.setToken(data.accessToken);
        return data;
      }
    } catch (e) {
      console.warn('Login endpoint offline, simulating local session');
    }

    // Mock Login
    const mockToken = "mock_jwt_token_" + Date.now();
    this.setToken(mockToken);
    return {
      accessToken: mockToken,
      user: {
        id: 1,
        name: email.includes('employer') ? 'TechCorp Employer' : 'Alice Candidate',
        email: email,
        role: email.includes('employer') ? 'EMPLOYER' : 'CANDIDATE'
      }
    };
  }
};
