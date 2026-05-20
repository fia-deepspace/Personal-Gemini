# ✦ fia-deepspace Frontend

> Your AI-powered workspace for conversations, projects, and intelligent agents. 🚀 Built with cutting-edge web technologies and designed for maximum productivity.

![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black.svg)
![React](https://img.shields.io/badge/React-19.2.4-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)

---

## ✨ Features at a Glance

| Feature | Description |
|---------|-------------|
| 🤖 **AI Chat Interface** | Intelligent conversations with context-aware responses & multi-session management |
| 📦 **Project Management** | Organize and track multiple projects in one unified space |
| 🔧 **Agent Control** | Deploy, configure, and manage AI agents with precision |
| 📚 **Knowledge Base** | Comprehensive repository with powerful search & retrieval |
| 🌐 **Web Search** | Real-time information integration for enhanced responses |
| 💾 **Session Persistence** | Auto-save all conversations, settings, and preferences |
| 🔐 **Secure Auth** | Google OAuth authentication for safe access |
| 📱 **Fully Responsive** | Seamless experience on desktop, tablet, and mobile |

---

## 📸 Gallery

### Dashboard & Chat Interface
![Chat Dashboard](./frontend/public/application_images/1.png)

### Agent Configuration & Management
![Agent Configuration](./frontend/public/application_images/2.png)

### Project Organization
![Projects](./frontend/public/application_images/3.png)

### Knowledge Base Explorer
![Knowledge Base](./frontend/public/application_images/4.png)

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** 18 or higher
- **npm** 9 or higher

### 1️⃣ Installation

```bash
# Navigate to the frontend directory
cd frontend

# Install all dependencies
npm install
```

### 2️⃣ Development Server

```bash
# Start the development server with hot-reload
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser! 🎉

### 3️⃣ Production Build

```bash
# Create optimized production build
npm run build

# Start production server
npm start
```

### 4️⃣ Code Quality

```bash
# Run ESLint for code quality checks
npm run lint
```

---

## 🛠️ Tech Stack

```
├── Next.js 16.2.6        → Modern React framework with SSR/SSG
├── React 19.2.4          → UI components & state management
├── TypeScript 5.x        → Type-safe development
├── Tailwind CSS 4.x      → Utility-first styling
└── Lucide React 1.16.0   → Beautiful, consistent icons
```

---

## 📁 Project Architecture

```
src/
├── app/                          # Next.js 16 App Router
│   ├── layout.tsx                # Root layout component
│   ├── page.tsx                  # 🏠 Main dashboard
│   ├── login/                    # 🔓 Authentication
│   └── auth/                     # OAuth callback handler
│
├── components/                   # Reusable UI components
│   ├── ChatArea/                 # 💬 Chat interface & messaging
│   ├── AgentsArea/               # 🤖 Agent management hub
│   ├── ProjectsArea/             # 📦 Project dashboard
│   ├── KnowledgeArea/            # 📚 Knowledge base viewer
│   ├── Sidebar/                  # 🧭 Navigation & sessions
│   └── DocViewer/                # 📄 Document preview panel
│
├── context/                      # React Context API
│   └── AuthContext.tsx           # 🔐 Authentication state
│
├── hooks/                        # Custom React hooks
│   └── useChat.ts                # 💬 Chat management logic
│
└── styles/                       # Global & component styles
    └── globals.css               # Tailwind directives
```

---

## 🔑 Key Capabilities

### 💬 Intelligent Conversations
- **Multi-session management** - Keep multiple conversations active
- **Context awareness** - AI remembers conversation history
- **Web search integration** - Toggle real-time search per session
- **Message editing** - Edit and retry messages anytime
- **Persistent history** - Never lose important conversations

### 🤖 Powerful Agent System
- **Custom configurations** - Tailor agents to your needs
- **Real-time monitoring** - Track agent performance
- **Quick deployment** - Launch agents with one click
- **Detail dashboard** - Deep insights into agent behavior

### 📦 Smart Project Organization
- **Centralized tracking** - Manage all projects in one place
- **Easy navigation** - Quick switching between projects
- **Scalable structure** - Organize projects by category

### 📚 Knowledge Repository
- **Fast search** - Find information instantly
- **Well-organized** - Hierarchical knowledge structure
- **Easy updates** - Keep knowledge fresh and relevant

---

## 🎯 Development Workflow

### Code Style
- Follows Next.js 16 conventions
- TypeScript strict mode enabled
- ESLint configured for code quality
- Tailwind CSS for consistent styling

### Component Structure
- Modular, reusable components
- Clear separation of concerns
- CSS Modules for scoped styling
- React hooks for state management

### Performance
- Server-side rendering (SSR)
- Static generation (SSG) where applicable
- Image optimization
- Code splitting & lazy loading

---

## 🔐 Authentication Flow

```mermaid
User → Google OAuth → Callback Handler → Dashboard
```

The app uses Google OAuth for secure authentication:
1. User clicks "Sign in with Google"
2. Redirected to Google authorization
3. Callback handler authenticates user
4. Automatic redirect to dashboard

---

## 🌐 Environment Configuration

Create `.env.local` in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# OAuth (if self-hosted)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_client_id
```

---

## 📦 Available Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | 🚀 Start development server on port 3000 |
| `npm run build` | 📦 Create optimized production build |
| `npm start` | ▶️ Run production server |
| `npm run lint` | 🔍 Check code quality with ESLint |

---

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Deploy with one command
vercel deploy
```

### Docker
```bash
# Build Docker image
docker build -t fia-deepspace-frontend .

# Run container
docker run -p 3000:3000 fia-deepspace-frontend
```

### Traditional Hosting
```bash
npm run build
npm start
```

---

## 🎨 Design Philosophy

- **User-Centric** - Intuitive interface prioritizes user experience
- **Performance-First** - Optimized for speed and responsiveness
- **Accessibility** - WCAG compliant for inclusive design
- **Mobile-Ready** - Works beautifully on all devices
- **Dark-Friendly** - Proper contrast and readability

---

## 📚 Learn More

- [Next.js 16 Documentation](https://nextjs.org/docs)
- [React 19 Features](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS Guide](https://tailwindcss.com/docs)
- [Lucide Icons](https://lucide.dev)

---

## 🤝 Contributing

We welcome contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - feel free to use it in your projects!

---

## 💡 Roadmap

- ✅ Multi-session chat interface
- ✅ Agent management system  
- ✅ Project organization
- 🔄 Advanced search with filters
- 🔄 Real-time collaboration
- 🔄 Custom agent templates
- 🔄 Export chat history
- 🔄 Integration with external APIs

---

## 🆘 Support & Feedback

- 📧 Email: faizan.popatiya@cognida.ai
- 🐛 Report issues on GitHub
- 💬 Discussions & feedback welcome

---

<div align="center">

**Made with ❤️ for intelligence and productivity**

*Elevate your workflow with AI-powered collaboration*

</div>
