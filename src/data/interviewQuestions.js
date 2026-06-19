export const interviewQuestions = {
  hr: [
    {
      id: 'hr-1',
      question: 'Tell me about a time you had a conflict with a team member. How did you resolve it and what was the outcome?',
      suggestedPoints: ['Keep it professional', 'Use the STAR method (Situation, Task, Action, Result)', 'Focus on collaboration and mutual learning', 'End with positive growth']
    },
    {
      id: 'hr-2',
      question: 'Why do you want to join our company, and what makes you the ideal candidate for this role?',
      suggestedPoints: ['Mention specific company values or product details', 'Align your experience with company mission', 'Highlight unique skills (e.g. cloud dev, frontend efficiency)', 'Show enthusiasm and long-term ambition']
    },
    {
      id: 'hr-3',
      question: 'Describe a situation where you had to meet a tight deadline under immense pressure. What strategies did you employ?',
      suggestedPoints: ['Prioritization of tasks (MVP concept)', 'Clear communication with stakeholders', 'Delegation or focus blocks', 'Post-mortem evaluation of the project pipeline']
    }
  ],
  frontend: [
    {
      id: 'fe-1',
      question: 'Explain the difference between Virtual DOM and Shadow DOM, and how React optimizes rendering updates.',
      suggestedPoints: ['Virtual DOM: React memory representation of standard DOM', 'Shadow DOM: Web component technology for scoping styles', 'Reconciliation & Diffing algorithm (O(N) heuristic)', 'Batching updates and React Fiber architecture']
    },
    {
      id: 'fe-2',
      question: 'How do you optimize a React application that is experiencing slow rendering on large lists?',
      suggestedPoints: ['Windowing/Virtualization (e.g. react-window, react-virtualized)', 'Memoization helpers (useMemo, useCallback, React.memo)', 'Throttling / Debouncing user input callbacks', 'Avoiding inline objects/functions in render passes']
    },
    {
      id: 'fe-3',
      question: 'Explain CSS specificity and how you structure selectors in a large-scale project to avoid conflicts.',
      suggestedPoints: ['Specificity hierarchy (inline, ID, class/attribute, element)', 'BEM (Block Element Modifier) convention', 'CSS Modules / Styled Components for CSS scoping', 'Utility-first approach (like Tailwind) to avoid customization overrides']
    }
  ],
  backend: [
    {
      id: 'be-1',
      question: 'What is connection pooling, and why is it crucial in database architectures?',
      suggestedPoints: ['Saves overhead of opening/closing TCP sockets per query', 'Pre-allocated idle connections reused by request threads', 'Prevents connection exhaustion in DBMS (Max Connections)', 'Configuring pool size based on hardware limits']
    },
    {
      id: 'be-2',
      question: 'How do you handle horizontal scaling in a backend server that relies on user sessions?',
      suggestedPoints: ['Stateless server architecture', 'External centralized session store (e.g., Redis, Memcached)', 'Sticky sessions at the load balancer level (less ideal)', 'JWT tokens containing self-signed session data']
    },
    {
      id: 'be-3',
      question: 'Explain the difference between REST, GraphQL, and gRPC. When would you use each?',
      suggestedPoints: ['REST: Resource-oriented, HTTP standard verbs, simple caching', 'GraphQL: Query language, single endpoint, client controls returned schema', 'gRPC: Protocol Buffers over HTTP/2, high-performance binary payload, RPC model', 'Microservices = gRPC, Public APIs = REST/GraphQL']
    }
  ],
  python: [
    {
      id: 'py-1',
      question: 'What is the Global Interpreter Lock (GIL) in Python, and how does it impact multi-threaded programs?',
      suggestedPoints: ['GIL prevents multiple native threads from executing Python bytecodes concurrently', 'Impacts CPU-bound programs by serializing execution', 'I/O-bound tasks release the GIL during wait states', 'Workarounds: multiprocessing module, alternative runtimes like PyPy/Jython']
    },
    {
      id: 'py-2',
      question: 'Explain the difference between a shallow copy and a deep copy in Python, and how you perform both.',
      suggestedPoints: ['Shallow copy: copies reference objects, changes in nested lists reflect in both', 'Deep copy: copies recursively all contents, no shared references', '`copy.copy()` vs `copy.deepcopy()`', 'Immutables vs mutable structures behavior']
    }
  ],
  sql: [
    {
      id: 'sql-1',
      question: 'What is the difference between WHERE and HAVING clauses? Give an example.',
      suggestedPoints: ['WHERE filters rows BEFORE grouping occurs', 'HAVING filters grouped results AFTER GROUP BY is applied', 'Aggregates (SUM, AVG) can only be used with HAVING', 'Example code structure: SELECT, WHERE, GROUP BY, HAVING']
    },
    {
      id: 'sql-2',
      question: 'Explain database normalization (1NF, 2NF, 3NF) and when you might intentionally denormalize a schema.',
      suggestedPoints: ['1NF: Atomic values, no repeating groups', '2NF: 1NF + no partial key dependencies', '3NF: 2NF + no transitive dependencies', 'Denormalization: improve read performance by avoiding expensive multi-table joins']
    }
  ],
  system_design: [
    {
      id: 'sd-1',
      question: 'Design a highly available URL shortening service like Bit.ly. What are the key components and scaling bottlenecks?',
      suggestedPoints: ['Hashing functions (MD5/Base62 collision resolution)', 'Database selection: NoSQL (KV store) vs RDBMS', 'Caching layer (Redis) for hot read keys', 'Rate limiting and database partitioning by hash keys']
    },
    {
      id: 'sd-2',
      question: 'How would you design a real-time notification service that sends push messages to millions of connected web clients?',
      suggestedPoints: ['WebSocket connection managers (horizontal scaling challenge)', 'Message Broker (Kafka / RabbitMQ) for task queue distribution', 'Pub/Sub model using Redis or AWS SNS', 'Client heartbeat ping/pong to prune dead sockets']
    }
  ]
};
