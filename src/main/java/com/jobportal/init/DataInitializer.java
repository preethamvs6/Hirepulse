package com.jobportal.init;

import com.jobportal.entity.*;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.CompanyProfileRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CompanyProfileRepository companyProfileRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already initialized with data.");
            return;
        }

        log.info("Seeding Indian Job Portal sample data...");

        // ── Employers ──
        User employer1 = userRepository.save(User.builder()
                .name("Priya Sharma")
                .email("employer@razorpay.com")
                .password(passwordEncoder.encode("password123"))
                .role(Role.EMPLOYER)
                .build());

        User employer2 = userRepository.save(User.builder()
                .name("Arjun Mehta")
                .email("hiring@flipkart.com")
                .password(passwordEncoder.encode("password123"))
                .role(Role.EMPLOYER)
                .build());

        // ── Candidates ──
        User candidate1 = userRepository.save(User.builder()
                .name("Ravi Kumar")
                .email("candidate@dev.com")
                .password(passwordEncoder.encode("password123"))
                .role(Role.CANDIDATE)
                .build());

        User candidate2 = userRepository.save(User.builder()
                .name("Ananya Iyer")
                .email("ananya.iyer@gmail.com")
                .password(passwordEncoder.encode("password123"))
                .role(Role.CANDIDATE)
                .build());

        // ── Company Profiles ──
        companyProfileRepository.save(CompanyProfile.builder()
                .user(employer1)
                .companyName("Razorpay")
                .description("India's leading full-stack financial solutions company powering payments for lakhs of businesses across India.")
                .website("https://razorpay.com")
                .location("Bangalore, Karnataka")
                .build());

        companyProfileRepository.save(CompanyProfile.builder()
                .user(employer2)
                .companyName("Flipkart")
                .description("India's homegrown e-commerce marketplace, a Walmart company, serving crores of customers with the widest product selection.")
                .website("https://flipkart.com")
                .location("Bangalore, Karnataka")
                .build());

        // ── Jobs ──
        Job job1 = jobRepository.save(Job.builder()
                .employer(employer1)
                .title("Senior Backend Engineer - Java/Spring Boot")
                .description("Join Razorpay's core payments team to design and scale high-throughput transaction processing microservices handling millions of UPI and card payments daily. You will work on Spring Boot, Kafka, Redis, and MySQL to ensure 99.99% uptime for India's fastest-growing payment gateway.")
                .requirements("• 5+ years experience in Java, Spring Boot, and Microservices\n• Strong knowledge of MySQL, Redis, Kafka, and RabbitMQ\n• Experience with payment systems, UPI, or fintech domain preferred\n• Familiarity with AWS/GCP cloud infrastructure and Docker/Kubernetes")
                .location("Bangalore, Karnataka")
                .jobType(JobType.FULL_TIME)
                .experienceLevel(ExperienceLevel.THREE_TO_FIVE_YEARS)
                .salaryMin(new BigDecimal("2500000"))
                .salaryMax(new BigDecimal("4000000"))
                .postedDate(LocalDateTime.now().minusDays(3))
                .isActive(true)
                .build());

        Job job2 = jobRepository.save(Job.builder()
                .employer(employer1)
                .title("Frontend Developer - React.js")
                .description("Build world-class merchant dashboards and payment checkout experiences used by lakhs of Indian businesses. Collaborate with designers and backend engineers to ship pixel-perfect, performant UIs using React 18, TypeScript, and our custom design system.")
                .requirements("• 2+ years of frontend experience with React.js and TypeScript\n• Proficiency in HTML5, CSS3, responsive design, and CSS Grid/Flexbox\n• Experience with REST API integration and state management (Redux/Zustand)\n• Knowledge of web performance optimization and accessibility standards")
                .location("Remote")
                .jobType(JobType.REMOTE)
                .experienceLevel(ExperienceLevel.ONE_TO_THREE_YEARS)
                .salaryMin(new BigDecimal("1200000"))
                .salaryMax(new BigDecimal("2000000"))
                .postedDate(LocalDateTime.now().minusDays(1))
                .isActive(true)
                .build());

        Job job3 = jobRepository.save(Job.builder()
                .employer(employer2)
                .title("Data Science Intern - Machine Learning")
                .description("Flipkart's Data Science team is hiring interns to work on recommendation engines, demand forecasting, and search ranking algorithms that impact crores of Indian shoppers. You'll work with real production datasets at massive scale.")
                .requirements("• Pursuing B.Tech/M.Tech/MS in CS, Data Science, Statistics, or Mathematics\n• Strong Python skills with NumPy, Pandas, Scikit-learn, and PyTorch/TensorFlow\n• Understanding of ML algorithms: regression, classification, clustering, NLP basics\n• Good problem-solving skills and familiarity with SQL")
                .location("Bangalore, Karnataka")
                .jobType(JobType.INTERNSHIP)
                .experienceLevel(ExperienceLevel.FRESHER)
                .salaryMin(new BigDecimal("40000"))
                .salaryMax(new BigDecimal("80000"))
                .postedDate(LocalDateTime.now().minusDays(2))
                .isActive(true)
                .build());

        Job job4 = jobRepository.save(Job.builder()
                .employer(employer2)
                .title("DevOps Engineer - Cloud Infrastructure")
                .description("Manage and scale Flipkart's massive cloud infrastructure supporting India's biggest sale events like Big Billion Days. Work with Kubernetes clusters, Terraform, CI/CD pipelines, and monitoring systems handling 10x traffic spikes.")
                .requirements("• 3+ years hands-on experience with AWS/GCP cloud services\n• Expertise in Kubernetes, Docker, Terraform, and Ansible\n• Experience with CI/CD (Jenkins, GitHub Actions) and monitoring (Prometheus, Grafana)\n• Knowledge of Linux system administration and shell scripting")
                .location("Hyderabad, Telangana")
                .jobType(JobType.FULL_TIME)
                .experienceLevel(ExperienceLevel.THREE_TO_FIVE_YEARS)
                .salaryMin(new BigDecimal("2000000"))
                .salaryMax(new BigDecimal("3500000"))
                .postedDate(LocalDateTime.now().minusDays(4))
                .isActive(true)
                .build());

        Job job5 = jobRepository.save(Job.builder()
                .employer(employer1)
                .title("Product Analyst - Growth & Payments")
                .description("Drive product decisions at Razorpay using data. Analyze merchant onboarding funnels, payment success rates, and growth metrics. Work closely with product managers and engineers to identify opportunities and measure impact across India's SMB segment.")
                .requirements("• 1-3 years of experience in product/business analytics\n• Proficiency in SQL, Excel, and data visualization tools (Tableau/Metabase)\n• Experience with Python for data analysis is a plus\n• Strong communication and storytelling skills with data")
                .location("Pune, Maharashtra")
                .jobType(JobType.FULL_TIME)
                .experienceLevel(ExperienceLevel.ONE_TO_THREE_YEARS)
                .salaryMin(new BigDecimal("1000000"))
                .salaryMax(new BigDecimal("1800000"))
                .postedDate(LocalDateTime.now().minusDays(1))
                .isActive(true)
                .build());

        // ── Sample Applications ──
        applicationRepository.save(Application.builder()
                .job(job1)
                .candidate(candidate1)
                .resumeUrl("/uploads/ravi_kumar_resume.pdf")
                .coverNote("Namaste! I have 5 years of experience building Java Spring Boot microservices at a fintech startup in Mumbai. I'm very excited about the opportunity to work on Razorpay's core payment systems.")
                .status(ApplicationStatus.APPLIED)
                .appliedDate(LocalDateTime.now().minusDays(1))
                .build());

        applicationRepository.save(Application.builder()
                .job(job2)
                .candidate(candidate2)
                .resumeUrl("/uploads/ananya_iyer_resume.pdf")
                .coverNote("I'm a passionate frontend developer from Chennai with 2 years of React experience. I love building accessible and performant web applications.")
                .status(ApplicationStatus.SHORTLISTED)
                .appliedDate(LocalDateTime.now().minusDays(2))
                .build());

        log.info("Indian Job Portal sample data seeded successfully!");
    }
}
