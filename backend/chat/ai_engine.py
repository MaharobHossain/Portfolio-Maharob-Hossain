import re

from projects.models import Project
from testimonials.models import Testimonial

PORTFOLIO_PROFILE = {
    "name": "Maharob Hossain",
    "role": "Full-Stack Developer & Shopify Expert",
    "location": "Mohakhali, Dhaka, Bangladesh",
    "email": "devmaharob@gmail.com",
    "phone": "01817850177",
    "availability": (
        "Maharob is currently available for freelance projects, custom Shopify builds, "
        "full-stack web development collaborations, and career opportunities."
    ),
    "skills": {
        "Frontend": ["HTML", "CSS", "JavaScript", "TypeScript", "React.js", "Next.js", "Tailwind CSS", "Bootstrap"],
        "Backend": ["Node.js", "Express.js", "NestJS", "Django"],
        "Database": ["PostgreSQL", "MongoDB"],
        "ORM": ["Drizzle ORM", "TypeORM"],
        "Shopify": [
            "Shopify Liquid",
            "Shopify Theme Development",
            "Custom Shopify Sections",
            "Shopify App Development",
            "Polaris",
            "Remix",
        ],
        "Tools": ["Git", "GitHub", "Postman", "Vercel", "Docker"],
    },
    "experience": (
        "1. Frontend Developer at Softvence Agency (26 April 2025 – Present): Working on modern web "
        "development projects, contributing to frontend implementation and expanding into backend development.\n"
        "2. Web Designer Trainer at Simec Institute of Technology (March 2024 – ~7 months): Supported "
        "learners in understanding web design and development fundamentals."
    ),
    "education": (
        "• Diploma in Engineering in Computer Technology — Kushtia Polytechnic Institute (Completed 2023), "
        "focused on Problem Solving, Web Design & Development, Data Structures, and Networking Basics.\n"
        "• Industrial Training Bootcamp (React.js & Web Development) — KODEEO LIMITED (Sep 2023 – Dec 2023), "
        "covering React.js, HTML, CSS, JavaScript, and MongoDB."
    ),
    "services": [
        ("Custom ERP & CRM", "Tailored business software with role-based dashboards, inventory, billing, CRM pipelines, and analytics."),
        ("AI & Custom SaaS Solutions", "Multi-tenant SaaS platforms, AI assistants & automation, subscription billing, and scalable APIs."),
        ("Custom Website", "Modern React, Next.js & TypeScript websites, custom admin CMS, SEO, and responsive UI."),
        ("Shopify Website & Shopify App", "Custom Shopify Liquid themes, conversion-focused sections, and embedded Polaris & Remix apps."),
    ],
    "socials": {
        "LinkedIn": "https://www.linkedin.com/in/maharob-hossain-89018a2ab",
        "GitHub": "https://github.com/MaharobHossain",
        "Facebook": "https://www.facebook.com/share/1FZiix7mv9/",
        "Instagram": "https://www.instagram.com/maharob_8880",
    },
}


def _tokenize(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower()))


def generate_ai_reply(user_message: str) -> str:
    """
    Generate an immediate, context-aware reply grounded in Maharob's portfolio
    data and live PostgreSQL Projects, Services, and Testimonials records.
    """
    query = user_message.strip()
    lower = query.lower()
    tokens = _tokenize(query)

    projects = list(Project.objects.filter(is_published=True).order_by("display_order", "-created_at"))
    testimonials = list(Testimonial.objects.filter(is_published=True).order_by("display_order", "-created_at"))

    # Check if visitor asks about a specific project by title/keyword
    matched_projects = [
        p for p in projects
        if p.title.lower() in lower
        or any(tok in _tokenize(p.title) for tok in tokens if len(tok) > 3)
    ]

    sections: list[str] = []

    if matched_projects:
        lines = ["Here are the matching project details from Maharob's portfolio:"]
        for proj in matched_projects[:3]:
            techs = ", ".join(proj.technologies) if proj.technologies else "Web Technologies"
            line = f"• {proj.title}: {proj.short_description} (Stack: {techs})"
            if proj.github_url:
                line += f" — GitHub: {proj.github_url}"
            lines.append(line)
        sections.append("\n".join(lines))

    # Greeting check (only if short greeting with no deeper topic)
    greeting_words = {"hi", "hello", "hey", "assalamualaikum", "salam", "greetings"}
    if tokens & greeting_words and len(tokens) <= 4 and not matched_projects:
        return (
            "Hello! I'm Maharob Hossain's portfolio assistant. You can ask me anything about "
            "his Full-Stack & Shopify skills, live projects, services, work experience, education, "
            "or how to get in touch. Maharob can also reply directly to this chat from his dashboard!"
        )

    # Skills & Technologies
    skill_keywords = {
        "skill", "skills", "tech", "stack", "technology", "technologies", "react", "next",
        "nextjs", "django", "nestjs", "node", "postgres", "postgresql", "mongodb", "typescript",
        "javascript", "tailwind", "docker", "orm", "drizzle", "typeorm", "polar", "polaris", "remix",
    }
    if tokens & skill_keywords:
        skill_lines = ["Maharob works across the full stack with:"]
        for cat, items in PORTFOLIO_PROFILE["skills"].items():
            skill_lines.append(f"• {cat}: {', '.join(items)}")
        sections.append("\n".join(skill_lines))

    # Shopify specifically
    if "shopify" in tokens or "liquid" in tokens or "store" in tokens or "ecommerce" in tokens:
        sections.append(
            "Shopify Expertise: Maharob specializes in Shopify Liquid, Shopify Theme Development, "
            "Custom Shopify Sections, and Shopify App Development using Remix & Polaris (including "
            "projects like the Sales Booster Shopify App)."
        )

    # Projects overview
    if (tokens & {"project", "projects", "work", "portfolio", "built", "github", "demo"}) and not matched_projects:
        if projects:
            proj_lines = [f"Maharob has {len(projects)} published projects on his portfolio:"]
            for p in projects[:5]:
                tech_str = ", ".join(p.technologies[:5]) if p.technologies else "Full-Stack"
                proj_lines.append(f"• {p.title} ({tech_str}) — {p.short_description}")
            proj_lines.append("You can explore all details and links on the Projects page (/projects).")
            sections.append("\n".join(proj_lines))
        else:
            sections.append("Projects are dynamically managed from the portfolio CMS and can be viewed on /projects.")

    # Services & Pricing / Hiring
    if tokens & {"service", "services", "offer", "build", "hire", "freelance", "available", "availability", "work", "cost", "price", "quote", "erp", "crm", "saas", "shopify"}:
        svc_lines = ["Services Maharob offers:"]
        for title, desc in PORTFOLIO_PROFILE["services"]:
            svc_lines.append(f"• {title}: {desc}")
        sections.append("\n".join(svc_lines))
        sections.append(PORTFOLIO_PROFILE["availability"])

    # Experience
    if tokens & {"experience", "job", "company", "agency", "softvence", "simec", "career", "trainer"}:
        sections.append(f"Experience:\n{PORTFOLIO_PROFILE['experience']}")

    # Education & Training
    if tokens & {"education", "study", "diploma", "polytechnic", "kushtia", "cgpa", "kodeeo", "bootcamp", "training", "degree"}:
        sections.append(f"Education & Training:\n{PORTFOLIO_PROFILE['education']}")

    # Testimonials
    if tokens & {"testimonial", "testimonials", "review", "reviews", "client", "clients", "feedback"}:
        if testimonials:
            t_lines = ["Client Testimonials:"]
            for t in testimonials[:3]:
                t_lines.append(f'• "{t.content}" — {t.client_name}, {t.client_designation}')
            sections.append("\n".join(t_lines))
        else:
            sections.append(
                "Client testimonials are managed directly from Maharob's CMS and appear on the homepage as verified reviews are published."
            )

    # Contact & Social Links
    if tokens & {"contact", "email", "mail", "phone", "call", "number", "location", "address", "dhaka", "mohakhali", "social", "linkedin", "facebook", "instagram", "reach", "talk"}:
        sections.append(
            f"Contact Information:\n"
            f"• Email: {PORTFOLIO_PROFILE['email']}\n"
            f"• Phone: {PORTFOLIO_PROFILE['phone']}\n"
            f"• Location: {PORTFOLIO_PROFILE['location']}\n"
            f"• LinkedIn: {PORTFOLIO_PROFILE['socials']['LinkedIn']}\n"
            f"• GitHub: {PORTFOLIO_PROFILE['socials']['GitHub']}\n"
            f"You can also send a direct inquiry on the Contact page (/contact)."
        )

    # About / Who is Maharob
    if tokens & {"who", "about", "maharob", "hossain", "yourself", "bio", "background"} and not sections:
        sections.append(
            f"{PORTFOLIO_PROFILE['name']} is a {PORTFOLIO_PROFILE['role']} based in "
            f"{PORTFOLIO_PROFILE['location']}. He is currently a Frontend Developer at Softvence Agency "
            "and builds full-stack web applications (React, Next.js, Django, NestJS, PostgreSQL) "
            "as well as custom Shopify themes and apps."
        )

    if sections:
        return "\n\n".join(sections)

    # Helpful fallback grounded in actual portfolio data
    return (
        f"I can help answer anything about {PORTFOLIO_PROFILE['name']} ({PORTFOLIO_PROFILE['role']}). "
        "Try asking about his tech stack (React, Next.js, Django, NestJS, Shopify), published "
        "projects (such as SnapCart or Capture Studio), services, experience at Softvence Agency, "
        "education, or contact details (devmaharob@gmail.com). Your message is also saved so "
        "Maharob can reply manually if needed!"
    )
