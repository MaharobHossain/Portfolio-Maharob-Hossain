from django.core.management.base import BaseCommand

from projects.models import Project
from services.models import Service

INITIAL_PROJECTS = [
    {
        "title": "SnapCart",
        "slug": "snapcart",
        "short_description": "Full-stack multi-vendor e-commerce marketplace built with modern frontend and backend technologies.",
        "full_description": (
            "SnapCart is a full-stack multi-vendor e-commerce marketplace featuring real-time vendor "
            "notifications via Socket.io, cloud media uploads with Cloudinary, structured relational data "
            "modeling with PostgreSQL and TypeORM, and a responsive Next.js & TypeScript storefront."
        ),
        "technologies": [
            "Next.js",
            "React",
            "TypeScript",
            "NestJS",
            "PostgreSQL",
            "TypeORM",
            "Socket.io",
            "Cloudinary",
        ],
        "github_url": "https://github.com/MaharobHossain/E-commerce-Fullstack-Website",
        "live_demo_url": "",
        "is_featured": True,
        "show_on_home": True,
        "is_published": True,
        "display_order": 1,
    },
    {
        "title": "Capture Studio",
        "slug": "capture-studio",
        "short_description": "Web-based screen recording application built with React and TypeScript.",
        "full_description": (
            "Capture Studio is a clean browser-based screen recording tool powered by React, TypeScript, "
            "and modern Web Media APIs, enabling quick screen capture and playback directly from the browser."
        ),
        "technologies": ["React", "TypeScript"],
        "github_url": "https://github.com/MaharobHossain/capture-studio",
        "live_demo_url": "",
        "is_featured": True,
        "show_on_home": True,
        "is_published": True,
        "display_order": 2,
    },
    {
        "title": "Sales Booster Shopify App",
        "slug": "sales-booster-shopify-app",
        "short_description": "Shopify application development project.",
        "full_description": (
            "A custom Shopify application project built using Shopify app tooling to help merchants "
            "extend storefront functionality and improve store workflows."
        ),
        "technologies": ["Shopify", "Remix", "Polaris", "TypeScript"],
        "github_url": "https://github.com/MaharobHossain/sales-booster-shopify-app",
        "live_demo_url": "",
        "is_featured": False,
        "is_published": True,
        "display_order": 3,
    },
    {
        "title": "ShopEasy",
        "slug": "shopeasy",
        "short_description": "React-based e-commerce learning project featuring product listings and shopping cart functionality.",
        "full_description": (
            "ShopEasy is a React-based e-commerce storefront focused on clean product browsing, "
            "category organization, and interactive shopping cart state management."
        ),
        "technologies": ["React", "JavaScript", "CSS"],
        "github_url": "",
        "live_demo_url": "",
        "is_featured": False,
        "is_published": True,
        "display_order": 4,
    },
]

INITIAL_SERVICES = [
    {
        "title": "Frontend Development",
        "slug": "frontend-development",
        "short_description": "Responsive, accessible interfaces built with React, Next.js, TypeScript, and Tailwind CSS.",
        "full_description": (
            "Engineering clean, component-driven web interfaces with strong typographic hierarchy, "
            "smooth motion, and reliable cross-device responsiveness."
        ),
        "icon_or_image": "layout",
        "features": ["React.js & Next.js", "TypeScript Architecture", "Responsive Tailwind UI"],
        "is_published": True,
        "display_order": 1,
    },
    {
        "title": "Backend Development",
        "slug": "backend-development",
        "short_description": "Structured REST APIs, database modeling, and authentication with Django, NestJS, and PostgreSQL.",
        "full_description": (
            "Designing maintainable backend services with secure authentication, role-based permissions, "
            "clean API contracts, and relational or document database schemas."
        ),
        "icon_or_image": "server",
        "features": ["Django REST Framework", "NestJS & Express.js", "PostgreSQL & MongoDB"],
        "is_published": True,
        "display_order": 2,
    },
    {
        "title": "Full-Stack Web Development",
        "slug": "full-stack-web-development",
        "short_description": "End-to-end web applications uniting polished frontend experiences with dependable backends.",
        "full_description": (
            "Taking web applications from initial data modeling and API design through frontend "
            "architecture, admin dashboards, media management, and deployment."
        ),
        "icon_or_image": "layers",
        "features": ["End-to-End Architecture", "Custom Admin CMS", "API & Media Integration"],
        "is_published": True,
        "display_order": 3,
    },
    {
        "title": "Shopify Theme Development",
        "slug": "shopify-theme-development",
        "short_description": "Bespoke Shopify storefronts crafted with Liquid, clean sections, and mobile-first layouts.",
        "full_description": (
            "Building custom Shopify themes using Liquid and Online Store 2.0 standards for fast, "
            "brand-aligned e-commerce storefronts."
        ),
        "icon_or_image": "shopping-bag",
        "features": ["Shopify Liquid", "Online Store 2.0", "Mobile-First Storefronts"],
        "is_published": True,
        "display_order": 4,
    },
    {
        "title": "Shopify Customization",
        "slug": "shopify-customization",
        "short_description": "Custom Shopify sections, theme enhancements, and storefront UX improvements tailored to merchants.",
        "full_description": (
            "Extending existing Shopify stores with reusable custom sections, dynamic product blocks, "
            "and tailored storefront interactions."
        ),
        "icon_or_image": "sliders",
        "features": ["Custom Shopify Sections", "Theme Enhancements", "Merchant Configurability"],
        "is_published": True,
        "display_order": 5,
    },
    {
        "title": "Shopify App Development",
        "slug": "shopify-app-development",
        "short_description": "Embedded Shopify apps built with Remix, Polaris, and modern web APIs.",
        "full_description": (
            "Developing custom Shopify applications using Remix and Shopify Polaris to add specialized "
            "features and automate store operations."
        ),
        "icon_or_image": "blocks",
        "features": ["Shopify Polaris UI", "Remix App Architecture", "Storefront Extensions"],
        "is_published": True,
        "display_order": 6,
    },
]


class Command(BaseCommand):
    help = "Seed initial portfolio Projects and Services idempotently without overwriting existing edits."

    def handle(self, *args, **options):
        created_projects = 0
        for item in INITIAL_PROJECTS:
            _, created = Project.objects.get_or_create(slug=item["slug"], defaults=item)
            if created:
                created_projects += 1

        created_services = 0
        for item in INITIAL_SERVICES:
            _, created = Service.objects.get_or_create(slug=item["slug"], defaults=item)
            if created:
                created_services += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Portfolio seed complete: {created_projects} projects created, {created_services} services created."
            )
        )
