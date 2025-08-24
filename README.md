# Mercor - Intelligent Recruitment Platform

A comprehensive, modern recruitment platform designed to streamline the hiring process through intelligent candidate assessment and selection. Built with React, TypeScript, and powered by a sophisticated scoring algorithm for data-driven hiring decisions.

## Overview

Mercor is an intelligent recruitment management system that automates and optimizes the hiring process through a multi-step workflow:

1. **Data Upload** - Import candidate information from various sources
2. **Configuration** - Set parameters, thresholds, and scoring criteria
3. **Initial Screening** - AI-powered candidate filtering based on requirements
4. **Assessment Management** - Send and track technical assessments
5. **Interview Management** - Schedule and conduct structured interviews
6. **Results & Selection** - Generate final recommendations and communicate decisions

## Key Features

- **Smart Candidate Scoring**: Multi-parameter scoring system with customizable weights
- **Advanced Filtering**: Filter candidates by location, salary, experience, education, and skills
- **Assessment Integration**: Built-in assessment management and scoring
- **Interview Scheduling**: Comprehensive interview management with feedback tracking
- **Real-time Analytics**: Live dashboard with candidate statistics and progress tracking
- **Responsive Design**: Modern, mobile-friendly interface built with Tailwind CSS
- **Type Safety**: Full TypeScript implementation for robust development
- **Modular Architecture**: Component-based structure for easy maintenance and scaling

## Tech Stack

### Frontend Framework

- **React 18.3.1** - Modern React with hooks and context
- **TypeScript 5.8.3** - Type-safe development experience
- **Vite 5.4.19** - Fast build tool and development server

### UI Components & Styling

- **Tailwind CSS 3.4.17** - Utility-first CSS framework
- **Radix UI** - Accessible, unstyled UI primitives
- **shadcn/ui** - Beautiful, customizable components
- **Lucide React** - Modern icon library
- **tailwindcss-animate** - Smooth animations

### State Management & Data

- **TanStack Query 5.83.0** - Server state management
- **React Hook Form 7.61.1** - Form handling and validation
- **Zod 3.25.76** - Schema validation
- **date-fns 3.6.0** - Date manipulation utilities

### Data Visualization

- **Recharts 2.15.4** - React charting library
- **React Day Picker** - Date selection component

### Development Tools

- **ESLint** - Code linting and formatting
- **PostCSS & Autoprefixer** - CSS processing
- **Vite SWC Plugin** - Fast refresh and compilation

## Getting Started

### Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (version 18.0 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/mercor.git
cd mercor
```

2. **Install dependencies**

```bash
npm install
# or
yarn install
```

3. **Start the development server**

```bash
npm run dev
# or
yarn dev
```

4. **Open your browser**
   Navigate to `http://localhost:8080` to see the application running.

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build the project for production
- `npm run build:dev` - Build the project in development mode
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint for code quality checks

## 📁 Project Structure

```
mercor/
├── public/                 # Static assets
├── src/
│   ├── components/
│   │   ├── ui/            # Reusable UI components
│   │   └── container/     # Feature-specific components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility libraries
│   ├── pages/             # Page components
│   ├── types/             # TypeScript type definitions
│   └── utils/             # Helper functions
├── package.json           # Dependencies and scripts
├── tailwind.config.ts     # Tailwind CSS configuration
├── tsconfig.json          # TypeScript configuration
└── vite.config.ts         # Vite configuration
```

## Usage

### 1. Upload Candidate Data

- Import candidate information via CSV or JSON files
- Support for bulk data upload with validation

### 2. Configure Assessment Parameters

- Set scoring weights for different criteria (location, salary, experience, education, skills)
- Define threshold values for screening steps
- Configure job-specific requirements

### 3. Screen Candidates

- Automatic scoring based on configured parameters
- Filter and sort candidates by various criteria
- Review candidate profiles and qualifications

### 4. Manage Assessments

- Send assessment links to qualified candidates
- Track completion status and scores
- Set minimum score thresholds for progression

### 5. Conduct Interviews

- Schedule interviews with selected candidates
- Record interview feedback and scores
- Evaluate candidates across multiple dimensions

### 6. Generate Results

- View final candidate rankings
- Export results and recommendations
- Send automated communication to candidates
