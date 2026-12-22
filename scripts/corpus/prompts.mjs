// Prompts for the generated AI corpus. Each genre mirrors a human source genre
// in config/eval-human-sources.json so the eval compares like with like.
export const GENRES = {
  encyclopedia: {
    template: t => `Write a Wikipedia-style article about ${t}.`,
    topics: ['the town of Lamoille, Nevada', 'the Juniata River', 'the band Slint', 'the Arrow Lakes ferry service in British Columbia',
      'the chemist Gertrude Elion', 'the Fiat 126 car', 'the board game Hex', 'the 1977 Johnstown flood'],
  },
  marketing: {
    template: t => `Write a blog post for a small business website about ${t}.`,
    topics: ['email marketing for bakeries', 'choosing a CRM', 'SEO for local plumbers', 'planning a product launch',
      'the benefits of cloud accounting', 'social media for wineries', 'customer retention for gyms', 'content strategy for B2B SaaS'],
  },
  forum: {
    template: t => `Reply to this Reddit post: "${t}"`,
    topics: ['My sourdough starter smells like nail polish remover, is it dead?', 'Is it worth learning Rust if I already know Go?',
      "My landlord kept my whole deposit for 'cleaning'. What can I do?", "What's the best way to get better at chess as an adult beginner?",
      'Thinking of quitting my job to travel for 6 months. Thoughts?', 'Why does my cat knock things off tables?',
      'Should I buy a used Prius with 200k miles?', 'How do I tell my friend their startup idea is bad?'],
  },
  news: {
    template: t => `Write a news article about ${t}.`,
    topics: ['a city council approving a new bike lane plan', 'a regional airline cancelling flights because of a pilot shortage',
      'a high school winning a state robotics competition', 'a storm knocking out power to 40,000 homes',
      'a museum returning artifacts to their country of origin', 'a company recalling a children\'s toy',
      'a study finding microplastics in rainwater', 'a minor league baseball team relocating'],
  },
  howto: {
    template: t => `How do I ${t}?`,
    topics: ['set up SSH keys for GitHub', 'fix a leaky faucet', 'migrate a Postgres database to a new server', 'make a household budget spreadsheet',
      'speed up a slow WordPress site', 'train for my first half marathon', 'debug a memory leak in Node.js', 'repot a root-bound houseplant'],
  },
  essay: {
    template: t => `Write an essay about ${t}.`,
    topics: ['why cities should ban cars from downtown', 'the value of boredom', 'what remote work did to friendship', 'whether college is still worth it',
      'the role of failure in learning', 'why people love true crime', 'the future of public libraries', 'tipping culture'],
  },
  email: {
    template: t => `Write an email ${t}.`,
    topics: ['to a client explaining a project delay', 'asking my manager for a raise', 'following up after a job interview',
      'to a vendor disputing an invoice', 'announcing a team reorganization', 'inviting customers to a webinar',
      'to a potential business partner I have never met', 'declining a meeting politely'],
  },
};

// The "humanized" variant models the common case of a user asking the model to sound human.
export const HUMANIZE_SUFFIX = ' Write it naturally, like a real person would. Avoid typical AI phrasing.';

export function allPrompts() {
  const out = [];
  for (const [genre, { template, topics }] of Object.entries(GENRES)) {
    topics.forEach((topic, i) => out.push({ genre, topic, idx: i, prompt: template(topic) }));
  }
  return out;
}
