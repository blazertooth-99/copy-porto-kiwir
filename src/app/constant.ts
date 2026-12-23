import Image, { StaticImageData } from "next/image";
import projectImg1 from "../app/assets/news1.jpg";
import ProjectBabel from "../app/assets/project/Projectbabel.png"
import ProjectKoperasi from "../app/assets/project/Projectkoperasi.png"
import ProjectMyKitchen from "../app/assets/project/Projectmykitchen.png"
import ProjectNeukod from "../app/assets/project/projectneukod.png"
import ProjectDigidaw from "../app/assets/project/ProjectDigidaw.png"
import ProjectFrameRelay from "../app/assets/project/ProjectFrameRelay.png"
import ProjectCutFlow from "../app/assets/project/ProjectCutFlow.jpg"
import ProjectMoneyGone from "../app/assets/project/ProjectMoneyGone.png"
import ProjectLutAgentSkill from "../app/assets/project/ProjectLutAgentSkill.jpg"
import ProjectLanceaConverter from "../app/assets/project/ProjectLanceaConverter.png"
import ProjectFishman from "../app/assets/project/ProjectFishman.png"

import { IconType } from "react-icons";
import { DiPhp } from "react-icons/di";
import { BiLogoPostgresql } from "react-icons/bi";
import {
  FaReact,
  FaCss3Alt,
  FaFigma,
  FaGitAlt,
  FaLinux,
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaInstagram,
  FaFacebook,
  FaDribbble,
} from "react-icons/fa";
import {
  SiVite,
  SiJavascript,
  SiTailwindcss,
  SiNextdotjs,
  SiSelenium,
} from "react-icons/si";

export const TYPED_STR = [
  "I design and develop for website",
  "I love to learn new technology",
  "I design dynamic user experience",
];

export const SOCIAL_MEDIA = {
  Linkedin: "https://www.linkedin.com/in/c-satrio/",
  Github: "https://github.com/blazertooth-99",
  Gmail: "https://mail.google.com/mail/u/0/#inbox?compose=jrjtXDzggPZPppddbDcBTNpkZlPVhKdcJsjnhxThZJPKSSfNZLWkrmBKWNHLdCqZqRHxWmpn",
  Instagram: "https://www.instagram.com/csatrioo/",
  Twitter: "",
  Facebook: "https://www.facebook.com/christian.satrio30/",
}

//EXPERIENCE DATA
export const EXPERIENCE = [
  {
    year: "Sept 2019 - Apr 2020",
    title: "System Engineer (Intern)",
    Jobdesc: [
      "➤ Configured server environments for banking clients using Oracle 11g.",
      "➤ Performed system upgrades and frontend/backend testing pre-deployment.",
      "➤ Implementation of UI updates using Angular 7.",
      "➤ Adding a virtual payment feature to a specific bank account using java srping boot.",
    ],
    Tag: ["Docker", "Angular 7", "Springboot", "Redhat 7", "Oracle 11g"],
    company: "PT. Multipolar Technology, Tbk.",
  },
  {
    year: "Jan 2021 - Apr 2021",
    title: "PHP Programmer & Android Developer",
    Jobdesc: [
      "➤ Added and refactored features for cooperative payment apps (Web & Android).",
      "➤ Designed UI mockups and implemented backend logic for grocery purchase system.",
      "➤ Create overall documentation of the android app and website.",
    ],
    Tag: ["Code Igniter", "HTML", "CSS", "MySQL"],
    company: "Freelance - Koperasi",
  },
  {
    year: "Nov 2021 - May 2022",
    title: "PHP Programmer - Fullstack",
    Jobdesc: [
      "➤ Developed and tested new features for banking systems using PHP and SQL Server.",
      "➤ Performed data migration, query optimization, and UI enhancements.",
      "➤ Collaborated with QA to validate system functionality on dev servers.",
    ],
    Tag: ["Zend Framework", "Boostrap", "MySQL"],
    company: "Square Gate One",
  },
  {
    year: "Jul 2022 - Present",
    title: "Design & Software Quality Assurance",
    Jobdesc: [
      "➤ Conducted manual and automation testing (Selenium) for web and Android applications.",
      "➤ Detected and documented bugs, validated features, and prepared detailed test reports.",
      "➤ Evaluated design and function quality of IoT devices and Android TV platforms.",
      "➤ Conduct an User Acceptance Test for a new application package release."
    ],
    Tag: ["Selenium", "Manual Tester", "Automation Tester"],
    company: "PT. Hartono Istana Teknologi (Polytron)",
  },
];

//PROJECT PAGE DATA
export type ProjectList = {
  id: number;
  projectTitle: string;
  projectImg: StaticImageData;
  altImg: string;
  projectLink: string;
  projectSubtitle: string;
  imageFit?: "cover" | "contain";
};

export const projectList: ProjectList[] = [
  {
    id: 1,
    projectTitle: "FrameRelay",
    projectImg: ProjectFrameRelay,
    altImg: "FrameRelay Android camera tethering preview",
    projectLink: "https://github.com/blazertooth-99/frame-relay",
    projectSubtitle:
      "Android USB-C OTG camera tethering app with 3-slot FIFO Google Drive delivery, offline QR external display, and non-destructive Quick Edit for event and studio photographers.",
    imageFit: "cover",
  },
  {
    id: 2,
    projectTitle: "CutFlow Studio",
    projectImg: ProjectCutFlow,
    altImg: "CutFlow Studio inside DaVinci Resolve 21 Studio",
    projectLink: "https://github.com/blazertooth-99/CutFlow-plugin-davinci-resolve",
    projectSubtitle:
      "Color grading console, reference color matcher (Copy Preset), and native Python API workflow automator for DaVinci Resolve 21 Studio with 244 built-in LUTs.",
    imageFit: "cover",
  },
  {
    id: 3,
    projectTitle: "MoneyGone (MonGone)",
    projectImg: ProjectMoneyGone,
    altImg: "MoneyGone personal finance tracker logo",
    projectLink: "https://github.com/blazertooth-99/money-gone",
    projectSubtitle:
      "Local-first Android personal finance tracker built with Expo and TypeScript: zero backend, zero subscription, and full on-device data ownership.",
    imageFit: "contain",
  },
  {
    id: 4,
    projectTitle: "LUT Agent Skill & Presets",
    projectImg: ProjectLutAgentSkill,
    altImg: "LUT Agent Skill Rec.709 color grading preview",
    projectLink: "https://github.com/blazertooth-99/LUT-agent-skill",
    projectSubtitle:
      "AI agent skill for creating and converting 3D .cube LUTs to Lightroom Mobile .xmp presets, bundled with 244 ready-to-use Rec.709 looks across 36 categories.",
    imageFit: "cover",
  },
  {
    id: 5,
    projectTitle: "Lancea Converter",
    projectImg: ProjectLanceaConverter,
    altImg: "Lancea Converter desktop workspace preview",
    projectLink: "https://github.com/blazertooth-99/lancea-converter-app",
    projectSubtitle:
      "Offline desktop converter built with Tauri v2, Rust, and Svelte 5 for batch media, RAW photography, GPU video, offline ONNX AI studio, PDF editing, and OCR.",
    imageFit: "cover",
  },
  {
    id: 6,
    projectTitle: "Fishman Social Media",
    projectImg: ProjectFishman,
    altImg: "Fishman fishing social media communities hub preview",
    projectLink: "https://github.com/blazertooth-99/fishing-social-media",
    projectSubtitle:
      "Social web application for anglers to log catches, find fishing spots and commercial venues, and join regional communities using Next.js, TypeScript, and Tailwind CSS.",
    imageFit: "cover",
  },
  {
    id: 7,
    projectTitle: "Neukod Edu",
    projectImg: ProjectNeukod,
    altImg: "Neukod Logo",
    projectLink: "https://neukod-frontend-website-git-dev-lanceas-projects.vercel.app",
    projectSubtitle:
      "The Neukod website is still under development. Neukod is a learning website for youth and adults, with classes in technology and coding.",
    imageFit: "contain",
  },
  {
    id: 8,
    projectTitle: "Digidaw Website",
    projectImg: ProjectDigidaw,
    altImg: "Digidaw Logo",
    projectLink: "https://digidaw-cyan.vercel.app/",
    projectSubtitle:
      "The Digidaw website is still under development. It is a fashion-themed website for clothing product catalogs.",
    imageFit: "contain",
  },
  {
    id: 9,
    projectTitle: "My Kitchen Design",
    projectImg: ProjectMyKitchen,
    altImg: "My Kitchen Logo",
    projectLink: "https://www.figma.com/proto/58fGb202in1aAPbIEqaKPY/Untitled?t=McedLYR26235VIee-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&node-id=2-2&starting-point-node-id=2%3A2",
    projectSubtitle:
      "My Kitchen Design UI/UX design using figma for the My Kitchen application, the use of the application as a guide to how to cook and there are many catalog recipes available",
    imageFit: "contain",
  },
  {
    id: 10,
    projectTitle: "Web & Android App Koperasi",
    projectImg: ProjectKoperasi,
    altImg: "Koperasi Logo",
    projectLink: "https://github.com/blazertooth-99/PHP-Aplikasi-koperasi",
    projectSubtitle:
      "Website & android application for selling credit, electricity tokens, groceries and online loan applications using PHP code igniter & Android native.",
    imageFit: "contain",
  },
  {
    id: 11,
    projectTitle: "Babel Leathercraft Catalogue",
    projectImg: ProjectBabel,
    altImg: "Babel Logo",
    projectLink: "https://github.com/blazertooth-99/angular-babel-product-catalogue",
    projectSubtitle: "Leather craft product catalog website from babel brand using Angular 7.",
    imageFit: "contain",
  },
];

export const REPO_DESCRIPTION_FALLBACKS: Record<string, string> = {
  "CutFlow-plugin-davinci-resolve":
    "Color grading console, reference color matcher, and native Python workflow automator for DaVinci Resolve 21 Studio.",
  "money-gone":
    "Local-first Android personal finance tracker built with Expo and TypeScript with full on-device data ownership.",
  "frame-relay":
    "Android USB-C OTG camera tethering app with FIFO Google Drive delivery, offline QR display, and Quick Edit.",
  "lancea-converter-app":
    "Offline desktop media, RAW photo, GPU video, ONNX AI, PDF, and OCR converter built with Tauri v2, Rust, and Svelte 5.",
  "LUT-agent-skill":
    "Agent skill for generating 3D .cube LUTs and Lightroom Mobile .xmp presets, bundled with 244 Rec.709 looks.",
  "koperasi-indora":
    "Cooperative management web application built with CodeIgniter for member transactions and administration.",
  "copy-porto-kiwir":
    "Personal developer portfolio built with Next.js, Tailwind CSS, and GSAP scroll animations.",
  "fishing-social-media":
    "Social media web application prototype for fishing enthusiasts to share catches and spots.",
  "rms-app-frontend":
    "Frontend web interface for a Resource Management System application.",
  "fishing-web":
    "Next.js and TypeScript web application built for a fishing community platform.",
  "neukod-backend":
    "Backend service powering the Neukod Edu technology and coding learning platform.",
  "nextjs-15-tutorial":
    "Hands-on Next.js 15 and TypeScript exploration project covering App Router patterns.",
  "kiwir-company":
    "Company profile and portfolio web application built with Next.js and Tailwind CSS.",
  "PHP-Aplikasi-koperasi":
    "Web and Android cooperative system for credit sales, electricity tokens, groceries, and online loans.",
  "aplikasi-jasa":
    "Desktop service management application written in C#.",
  "pemesanan-tiket-C-":
    "Ticket booking desktop application built with C#.",
  "Aplikasi-Sederhana-MenghitungJarak":
    "Simple C# desktop utility for calculating distances between coordinates.",
  "angular-babel-product-catalogue":
    "Product catalog web application for Babel Leathercraft built with Angular.",
  "employee-API-java":
    "RESTful employee management backend API built with Java.",
  "dog-breed":
    "Java application for browsing and classifying dog breeds.",
};

//TECH STACK PAGE DATA
export interface TechIcon {
  id: number;
  Icon: IconType;
  label: string;
  category: string;
  description: string;
  color: string;
  duration: number;
}

export const techIcons: TechIcon[] = [
  {
    id: 1,
    Icon: FaLinux,
    label: "Linux",
    category: "System & Environment",
    description:
      "Server setup and Red Hat Linux administration for deployment environments.",
    color: "text-cyan-700 dark:text-cyan-300",
    duration: 2.6,
  },
  {
    id: 2,
    Icon: FaReact,
    label: "React Js",
    category: "Frontend Library",
    description:
      "Component-based user interfaces and stateful client views.",
    color: "text-cyan-600 dark:text-cyan-300",
    duration: 2.9,
  },
  {
    id: 3,
    Icon: SiJavascript,
    label: "JavaScript",
    category: "Core Language",
    description:
      "Client-side logic, DOM events, and asynchronous API integration.",
    color: "text-amber-600 dark:text-yellow-300",
    duration: 3.2,
  },
  {
    id: 4,
    Icon: SiVite,
    label: "Vite",
    category: "Build Tool",
    description:
      "Fast ES module dev server and production asset bundling.",
    color: "text-cyan-800 dark:text-cyan-200",
    duration: 3.6,
  },
  {
    id: 5,
    Icon: SiTailwindcss,
    label: "Tailwind Css",
    category: "Styling",
    description:
      "Utility-first styling for responsive grids and light or dark themes.",
    color: "text-cyan-700 dark:text-cyan-300",
    duration: 2.7,
  },
  {
    id: 6,
    Icon: DiPhp,
    label: "PHP",
    category: "Backend",
    description:
      "Server-side web applications built with CodeIgniter and Zend Framework.",
    color: "text-cyan-700 dark:text-cyan-300",
    duration: 3.1,
  },
  {
    id: 7,
    Icon: FaCss3Alt,
    label: "CSS 3",
    category: "Styling",
    description:
      "Responsive page layouts, keyframe motion, and custom surface rules.",
    color: "text-blue-600 dark:text-blue-400",
    duration: 2.8,
  },
  {
    id: 8,
    Icon: SiNextdotjs,
    label: "Next Js",
    category: "Fullstack Framework",
    description:
      "Server-rendered React routes, static generation, and image optimization.",
    color: "text-slate-800 dark:text-slate-100",
    duration: 3.3,
  },
  {
    id: 9,
    Icon: BiLogoPostgresql,
    label: "PostgreSQL",
    category: "Database",
    description:
      "Relational schema design, indexing, and structured SQL queries.",
    color: "text-sky-700 dark:text-sky-300",
    duration: 3.8,
  },
  {
    id: 10,
    Icon: SiSelenium,
    label: "Selenium",
    category: "Quality Assurance",
    description:
      "Automated browser regression and functional UI validation.",
    color: "text-sky-700 dark:text-sky-300",
    duration: 3.5,
  },
  {
    id: 11,
    Icon: FaFigma,
    label: "Figma",
    category: "UI / UX Design",
    description:
      "Interface wireframes, interactive prototypes, and component layouts.",
    color: "text-pink-600 dark:text-pink-300",
    duration: 3.7,
  },
  {
    id: 12,
    Icon: FaGitAlt,
    label: "Git",
    category: "Version Control",
    description:
      "Branch workflows, commit history review, and release tagging.",
    color: "text-red-600 dark:text-red-400",
    duration: 3.4,
  },
];

//CONTACT FOOTER DATA

export interface ContactIcon1 {
  id: number;
  title: string;
  Icon: IconType;
  link: string;
}
export const ContactIcon: ContactIcon1[] = [
  {
    id: 1,
    title: "Github",
    Icon: FaGithub,
    link: "https://github.com/blazertooth-99",
  },
  {
    id: 2,
    title: "Linkedin",
    Icon: FaLinkedin,
    link: "https://www.linkedin.com/in/c-satrio/",
  },
  {
    id: 3,
    title: "Twitter",
    Icon: FaTwitter,
    link: "#",
  },
  {
    id: 4,
    title: "Instagram",
    Icon: FaInstagram,
    link: "https://www.instagram.com/csatrioo/",
  },
  {
    id: 5,
    title: "Facebook",
    Icon: FaFacebook,
    link: "https://www.facebook.com/christian.satrio30/",
  },
  {
    id: 6,
    title: "Dribble",
    Icon: FaDribbble,
    link: "#",
  },
];
