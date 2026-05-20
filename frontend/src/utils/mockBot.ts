interface BotResponse {
  text: string;
  documentId?: string;
}

export const getBotResponse = (userInput: string): BotResponse => {
  const query = userInput.toLowerCase();

  if (query.includes('next.js') || query.includes('nextjs') || query.includes('router') || query.includes('framework')) {
    return {
      text: "I've pulled up our comprehensive **Next.js App Router Architecture Guide** for you. It covers React Server Components (RSCs), client-side interactivity interleaving, and data streaming concepts. I've automatically loaded it in the right-hand panel for you to read!",
      documentId: 'nextjs-app-router'
    };
  }

  if (query.includes('css') || query.includes('style') || query.includes('token') || query.includes('glassmorphism') || query.includes('color')) {
    return {
      text: "Excellent question! Using vanilla CSS custom properties offers massive runtime flexibility. I have opened the **Advanced CSS Design Tokens Guide** in the right panel. It showcases HSL scaling, semantic layering, and glassmorphic card implementations.",
      documentId: 'css-architecture'
    };
  }

  if (query.includes('agent') || query.includes('agentic') || query.includes('ai') || query.includes('protocol') || query.includes('deepmind')) {
    return {
      text: "Fascinating! I've loaded the **fia-deepspace  Agentic Coding Protocol (v2.1)** in the right-hand panel. This document outlines structural guardrails, multi-step execution flows, and design system alignment for advanced AI pair programming.",
      documentId: 'agentic-coding'
    };
  }

  if (query.includes('ux') || query.includes('animation') || query.includes('transition') || query.includes('state') || query.includes('hover')) {
    return {
      text: "Visual aesthetics and micro-interactions are what separate standard tools from premium applications. I have loaded our **Premium UX Design & Micro-animations Guidelines** in the right-hand panel. Take a look at the interactive state checklist and physics settings!",
      documentId: 'ux-principles'
    };
  }

  // Default response
  return {
    text: "Hello! I'm your premium design assistant. I can chat with you about styling, architecture, and coding systems, and dynamically serve rich documentation. \n\nTry asking me about one of these topics to see the interactive **Right Document Panel** slide in action:\n*   **'Tell me about Next.js app router'**\n*   **'Show me the Advanced CSS design tokens guide'**\n*   **'Explain the AI Agentic coding protocol'**\n*   **'What are your UX and animation guidelines?'**",
  };
};
