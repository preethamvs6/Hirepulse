/**
 * HirePulse API Client — Indian Job Portal
 */
const API = 'http://localhost:8080/api';

window.JobPortalApi = {
  async getJobs(params = {}) {
    try {
      const q = new URLSearchParams();
      if (params.keyword) q.append('keyword', params.keyword);
      if (params.location && params.location !== 'ALL') q.append('location', params.location);
      if (params.jobType && params.jobType !== 'ALL') q.append('jobType', params.jobType);
      if (params.experienceLevel && params.experienceLevel !== 'ALL') q.append('experienceLevel', params.experienceLevel);
      q.append('page', params.page || 0);
      q.append('size', params.size || 12);

      const r = await fetch(`${API}/jobs?${q}`);
      if (r.ok) {
        const d = await r.json();
        return {
          content: (d.content || []).map(j => ({
            id: j.id, title: j.title,
            company: j.companyProfile?.companyName || j.employerName || 'Company',
            employerId: j.employerId,
            location: j.location, jobType: j.jobType, experienceLevel: j.experienceLevel,
            salaryMin: j.salaryMin, salaryMax: j.salaryMax, postedDate: j.postedDate,
            description: j.description, requirements: j.requirements,
            companyProfile: j.companyProfile
          })),
          totalPages: d.totalPages, totalElements: d.totalElements
        };
      }
    } catch (e) { console.warn('API unavailable, using mock data', e); }
    return filterMock(params);
  },

  async getJobById(id) {
    try {
      const r = await fetch(`${API}/jobs/${id}`);
      if (r.ok) {
        const j = await r.json();
        return {
          id: j.id, title: j.title,
          company: j.companyProfile?.companyName || j.employerName || 'Company',
          location: j.location, jobType: j.jobType, experienceLevel: j.experienceLevel,
          salaryMin: j.salaryMin, salaryMax: j.salaryMax, postedDate: j.postedDate,
          description: j.description, requirements: j.requirements,
          companyProfile: j.companyProfile
        };
      }
    } catch (e) {}
    return MOCK_JOBS.find(j => j.id == id) || MOCK_JOBS[0];
  }
};

/* Indian mock data fallback */
const MOCK_JOBS = [
  { id:1, title:"Senior Backend Engineer - Java/Spring Boot", company:"Razorpay", location:"Bangalore, Karnataka", jobType:"FULL_TIME", experienceLevel:"THREE_TO_FIVE_YEARS", salaryMin:2500000, salaryMax:4000000, postedDate:new Date(Date.now()-3*864e5).toISOString(), description:"Join Razorpay's core payments team to design and scale high-throughput transaction processing microservices handling millions of UPI and card payments daily.", requirements:"5+ years Java, Spring Boot\nMySQL, Redis, Kafka\nFintech domain experience preferred", companyProfile:{ companyName:"Razorpay", description:"India's leading full-stack financial solutions company.", location:"Bangalore, Karnataka" }},
  { id:2, title:"Frontend Developer - React.js", company:"Razorpay", location:"Remote", jobType:"REMOTE", experienceLevel:"ONE_TO_THREE_YEARS", salaryMin:1200000, salaryMax:2000000, postedDate:new Date(Date.now()-1*864e5).toISOString(), description:"Build world-class merchant dashboards and checkout experiences for lakhs of Indian businesses.", requirements:"2+ years React.js, TypeScript\nCSS Grid, Flexbox\nREST API integration", companyProfile:{ companyName:"Razorpay", description:"India's leading full-stack financial solutions company.", location:"Bangalore, Karnataka" }},
  { id:3, title:"Data Science Intern - Machine Learning", company:"Flipkart", location:"Bangalore, Karnataka", jobType:"INTERNSHIP", experienceLevel:"FRESHER", salaryMin:40000, salaryMax:80000, postedDate:new Date(Date.now()-2*864e5).toISOString(), description:"Work on recommendation engines and demand forecasting algorithms impacting crores of Indian shoppers.", requirements:"B.Tech/M.Tech in CS or Data Science\nPython, PyTorch, TensorFlow\nML algorithms fundamentals", companyProfile:{ companyName:"Flipkart", description:"India's homegrown e-commerce marketplace, a Walmart company.", location:"Bangalore, Karnataka" }},
  { id:4, title:"DevOps Engineer - Cloud Infrastructure", company:"Flipkart", location:"Hyderabad, Telangana", jobType:"FULL_TIME", experienceLevel:"THREE_TO_FIVE_YEARS", salaryMin:2000000, salaryMax:3500000, postedDate:new Date(Date.now()-4*864e5).toISOString(), description:"Manage Flipkart's massive cloud infrastructure supporting Big Billion Days traffic spikes.", requirements:"3+ years AWS/GCP\nKubernetes, Docker, Terraform\nPrometheus, Grafana", companyProfile:{ companyName:"Flipkart", description:"India's homegrown e-commerce marketplace.", location:"Bangalore, Karnataka" }},
  { id:5, title:"Product Analyst - Growth & Payments", company:"Razorpay", location:"Pune, Maharashtra", jobType:"FULL_TIME", experienceLevel:"ONE_TO_THREE_YEARS", salaryMin:1000000, salaryMax:1800000, postedDate:new Date(Date.now()-1*864e5).toISOString(), description:"Drive product decisions using data — analyze merchant onboarding funnels, payment success rates, and growth metrics.", requirements:"1-3 years analytics experience\nSQL, Excel, Tableau/Metabase\nPython for data analysis", companyProfile:{ companyName:"Razorpay", description:"India's leading full-stack financial solutions company.", location:"Pune, Maharashtra" }}
];

function filterMock(p) {
  let r = [...MOCK_JOBS];
  if (p.keyword) { const k=p.keyword.toLowerCase(); r=r.filter(j=>j.title.toLowerCase().includes(k)||j.description.toLowerCase().includes(k)); }
  if (p.location&&p.location!=='ALL') r=r.filter(j=>j.location.toLowerCase().includes(p.location.toLowerCase()));
  if (p.jobType&&p.jobType!=='ALL') r=r.filter(j=>j.jobType===p.jobType);
  if (p.experienceLevel&&p.experienceLevel!=='ALL') r=r.filter(j=>j.experienceLevel===p.experienceLevel);
  return { content:r, totalPages:1, totalElements:r.length };
}
